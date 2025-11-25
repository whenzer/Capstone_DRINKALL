// src/utils/apiService.ts

// --- Interfaces ---
interface RefreshResponse {
  accessToken?: string;
  refreshToken?: string;
  message?: string;
}

type FetchOptions = RequestInit & {
  headers?: HeadersInit;
};

// --- API Constants ---
const REFRESH_URL = "https://backend-lively-resonance-7984.fly.dev/api/user/token";
export const API_BASE_URL = "https://backend-lively-resonance-7984.fly.dev";

// Age-protected endpoints (checkout)
const AGE_PROTECTED_PATTERNS = [
  "/protected/checkout",
  "/protected/checkout-pickup",
  "/checkout",
];

// --- Helpers: Adult verification from stored user or token ---
function computeAgeFromDob(dob: string | Date | undefined): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  if (isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(base64);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function getIsAdult(): boolean {
  // 1) If explicitly set true, accept and short-circuit
  const explicit = localStorage.getItem("isAdult");
  if (explicit === "true") return true;

  // 2) Check stored userData
  try {
    const raw = localStorage.getItem("userData");
    if (raw) {
      const user = JSON.parse(raw);
      const ageField = typeof user?.age === "number" ? user.age : null;
      const age = ageField ?? computeAgeFromDob(user?.dateofbirth || user?.dob);
      if (typeof age === "number") {
        const adult = age >= 18;
        if (adult) localStorage.setItem("isAdult", "true");
        return adult;
      }
    }
  } catch {}

  // 3) Check accessToken payload
  const token = localStorage.getItem("accessToken");
  if (token) {
    const payload = decodeJwtPayload(token);
    if (payload) {
      const age = typeof payload["age"] === "number" ? (payload["age"] as number) : computeAgeFromDob(payload["dateofbirth"] as string | undefined);
      if (typeof age === "number") {
        const adult = age >= 18;
        if (adult) localStorage.setItem("isAdult", "true");
        return adult;
      }
    }
  }

  // Default unknown -> not adult
  return false;
}

/**
 * Fetch wrapper with automatic token refresh (localStorage version)
 */
async function fetchWithRefresh(
  url: string,
  options: FetchOptions = {}
): Promise<Response> {
  const accessToken = localStorage.getItem("accessToken");
  const refreshToken = localStorage.getItem("refreshToken");
  const fullUrl = url.startsWith(API_BASE_URL) ? url : `${API_BASE_URL}${url}`;

  // --- 1. Prepare headers ---
  const headers: Record<string, string> = {
    ...(options.headers instanceof Headers
      ? Object.fromEntries(options.headers.entries())
      : (options.headers as Record<string, string> | undefined) || {}),
  };

  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  // --- 2. Age enforcement for protected flows ---
  const isAdult = getIsAdult();
  if (AGE_PROTECTED_PATTERNS.some((p) => fullUrl.includes(p)) && !isAdult) {
    throw new Error("Age verification failed. You must be 18 or older to proceed.");
  }

  // --- 3. Make the request ---
  let response = await fetch(fullUrl, { ...options, headers });

  // --- 4. Handle expired token ---
  if (response.status === 401 || response.status === 403) {
    if (!refreshToken) {
      console.error("No refresh token found. Forcing logout.");
      handleForceLogout();
      throw new Error("Session expired");
    }

    // --- Attempt refresh ---
    const refreshResponse = await fetch(REFRESH_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    const refreshData: RefreshResponse = await refreshResponse.json();

    if (refreshResponse.ok && refreshData.accessToken) {
      // Save new tokens
      localStorage.setItem("accessToken", refreshData.accessToken);
      if (refreshData.refreshToken) {
        localStorage.setItem("refreshToken", refreshData.refreshToken);
      }

      // Retry original request
      const retryHeaders = {
        ...headers,
        Authorization: `Bearer ${refreshData.accessToken}`,
      };

      response = await fetch(fullUrl, { ...options, headers: retryHeaders });
      // If the retried response is not ok, attempt to surface server message
      if (!response.ok) {
        try {
          const json = await response.json().catch(() => null);
          const msg = json?.message || response.statusText || `Request failed (${response.status})`;
          throw new Error(msg);
        } catch (err) {
          throw err;
        }
      }
      return response;
    }

    // --- If refresh failed ---
    console.error("Refresh token failed. Logging out.");
    handleForceLogout();
    throw new Error("Session expired");
  }

  // Surface server error messages for non-OK responses so callers can display res.message
  if (!response.ok) {
    try {
      const json = await response.json().catch(() => null);
      const msg = json?.message || response.statusText || `Request failed (${response.status})`;
      throw new Error(msg);
    } catch (err) {
      throw err;
    }
  }

  return response;
}

// --- Utility: Clear storage and redirect ---
function handleForceLogout() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("userData");
  window.location.href = "/?sessionExpired=true";
}

export default fetchWithRefresh;
