import { useEffect, useState, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMenu, FiUser, FiMail, FiLock, FiShoppingBag, FiBook, FiUpload } from 'react-icons/fi';
import { FaTicketAlt } from 'react-icons/fa';
import { BiLogOut, BiPurchaseTagAlt } from 'react-icons/bi';
import { IoIosClose, IoMdArrowRoundBack } from 'react-icons/io';
import { IoCartOutline } from 'react-icons/io5';
// import removed: MdOutlineInventory2
import { useCart } from '../utils/cartContext';
import { BiHide, BiShow } from 'react-icons/bi';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import buildRegistrationPayload from '../utils/registerPayload';
import zxcvbn from 'zxcvbn';
import logo from '../assets/images/Drink-all-Yellow.png';
import yellowLogo from '../assets/images/Drink-all-Yellow.png';
import { GrUserAdmin } from 'react-icons/gr';
import { IoGameControllerOutline } from "react-icons/io5";
import TermsModal from './TermsModal';
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input';
import 'react-phone-number-input/style.css';

interface GlobalHeaderProps {
  onMenuToggle?: () => void;
}

const GlobalHeader: React.FC<GlobalHeaderProps> = ({ onMenuToggle }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [regEmail, setRegEmail] = useState('');
  const [regContact, setRegContact] = useState<string | undefined>('');
  const [regFirstName, setRegFirstName] = useState('');
  const [regMiddleName, setRegMiddleName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regDob, setRegDob] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regIdFile, setRegIdFile] = useState<File | null>(null);
  const [regIdBase64, setRegIdBase64] = useState<string | null>(null);
  const [regIdPreview, setRegIdPreview] = useState<string | null>(null);
  const [regIdError, setRegIdError] = useState<string | null>(null);
  const [isRegDragOver, setIsRegDragOver] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);
  const [regErrors, setRegErrors] = useState<{ email?: string; contact?: string; firstName?: string; lastName?: string; dob?: string; password?: string; confirmPassword?: string; terms?: string; form?: string }>({});
  const [isRegSubmitting, setIsRegSubmitting] = useState(false);
  const [regStrength, setRegStrength] = useState<'weak' | 'medium' | 'strong' | null>(null);
  const [regTermsAccepted, setRegTermsAccepted] = useState(false);
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
  const [isRegSuccessOpen, setIsRegSuccessOpen] = useState(false);
  const [regFlowId, setRegFlowId] = useState<string | null>(null);
  const [isPollingVerification, setIsPollingVerification] = useState(false);
  const pollingRef = useRef<number | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  let hoverOpenTimer: number | null = null;
  let hoverCloseTimer: number | null = null;
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [currentUserName, setCurrentUserName] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isUploadingId, setIsUploadingId] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadIdError, setUploadIdError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  // Resend verification states
  const [isResendingVerification, setIsResendingVerification] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendSuccess, setResendSuccess] = useState(false);
  // Cart badge count source
  const { items } = useCart() as any;
  const [cartItemCount, setCartItemCount] = useState<number>(0);

  const computeCartCount = useCallback(() => {
    try {
      const token = localStorage.getItem('accessToken');
      if (token) {
        const list = items || [];
        const count = list.reduce((sum: number, i: any) => sum + (typeof i.quantity === 'number' ? i.quantity : 0), 0);
        setCartItemCount(count);
      } else {
        const raw = localStorage.getItem('guest_cart');
        const list = raw ? JSON.parse(raw) : [];
        const count = Array.isArray(list) ? list.reduce((s: number, it: any) => s + (it.quantity || 0), 0) : 0;
        setCartItemCount(count);
      }
    } catch {
      setCartItemCount(0);
    }
  }, [items]);
  // Active route detection
  const { pathname } = useLocation();

  // Handle scroll event to change header appearance
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isSignInOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsSignInOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSignInOpen]);

  // Manage resend verification cooldown
  useEffect(() => {
    // Check for existing cooldown on mount/modal open
    if (isSignInOpen) {
      try {
        const cooldownData = localStorage.getItem('resendVerificationCooldown');
        if (cooldownData) {
          const { expiresAt } = JSON.parse(cooldownData);
          const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
          if (remaining > 0) {
            setResendCooldown(remaining);
          } else {
            localStorage.removeItem('resendVerificationCooldown');
          }
        }
      } catch {}
    }

    // Countdown timer
    if (resendCooldown > 0) {
      const timer = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) {
            try {
              localStorage.removeItem('resendVerificationCooldown');
            } catch {}
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [resendCooldown, isSignInOpen]);

  // Clean up temp email on unmount or page unload
  useEffect(() => {
    const cleanup = () => {
      try {
        localStorage.removeItem('tempEmailLogin');
      } catch {}
    };
    window.addEventListener('beforeunload', cleanup);
    return () => {
      cleanup();
      window.removeEventListener('beforeunload', cleanup);
    };
  }, []);

  // Lock background scroll when any modal is open
  useEffect(() => {
    const modalOpen = isSignInOpen || isRegisterOpen || isRegSuccessOpen || isUploadingId;
    if (modalOpen) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [isSignInOpen, isRegisterOpen, isRegSuccessOpen, isUploadingId]);

  // Live password strength using zxcvbn
  useEffect(() => {
    if (!regPassword) {
      setRegStrength(null);
      return;
    }
    const score = zxcvbn(regPassword).score;
    const level = score <= 1 ? 'weak' : score === 2 ? 'medium' : 'strong';
    setRegStrength(level);
  }, [regPassword]);

  // Set favicon to yellow logo
  useEffect(() => {
    const href = yellowLogo as unknown as string;
    let link = document.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.type = 'image/png';
    link.href = href;
  }, []);

  // Read user name from localStorage or token and keep cart count in sync
  useEffect(() => {
    const updateName = () => {
      try {
        const userDataRaw = localStorage.getItem('userData');
        if (userDataRaw) {
          const u = JSON.parse(userDataRaw);
          const name = u.firstname || u.firstName || u.name || null;
          setCurrentUserName(name);
          try { setIsAdmin(Boolean(u?.role === 'admin')); } catch { setIsAdmin(false); }
          return;
        }
        const token = localStorage.getItem('accessToken');
        if (token) {
          const [, payload] = token.split('.');
          if (payload) {
            const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
            const name = json.firstname || json.firstName || json.name || null;
            setCurrentUserName(name);
            try { setIsAdmin(Boolean(json?.role === 'admin' || json?.roles === 'admin')); } catch { setIsAdmin(false); }
            return;
          }
        }
        setCurrentUserName(null);
        setIsAdmin(false);
      } catch {
        setCurrentUserName(null);
        setIsAdmin(false);
      }
    };

    // Initialize
    updateName();
    computeCartCount();

    // Keep in sync across tabs and when guest_cart changes
    window.addEventListener('storage', updateName);
    window.addEventListener('storage', computeCartCount as any);
    window.addEventListener('guest_cart_updated', computeCartCount as EventListener);

    return () => {
      window.removeEventListener('storage', updateName);
      window.removeEventListener('storage', computeCartCount as any);
      window.removeEventListener('guest_cart_updated', computeCartCount as EventListener);
    };
  }, [computeCartCount]);

  // Listen for custom event to open sign-in modal
  useEffect(() => {
    const handleOpenSignIn = () => openSignIn();
    window.addEventListener('openSignInModal', handleOpenSignIn);
    return () => window.removeEventListener('openSignInModal', handleOpenSignIn);
  }, []);

  const toggleMenu = () => {
    setNavOpen((prev) => !prev);
    onMenuToggle?.();
  };

  const openSignIn = () => {
    setIsSignInOpen(true);
    setIsRegisterOpen(false);
    setErrors({});
    setShowPassword(false);
  };

  const closeSignIn = () => {
    setIsSignInOpen(false);
    setIsSubmitting(false);
    // Clean up temp email on close
    try {
      localStorage.removeItem('tempEmailLogin');
    } catch {}
  };

  const openRegister = () => {
    setIsRegisterOpen(true);
    setIsSignInOpen(false);
    setRegErrors({});
    setShowRegPassword(false);
    setShowRegConfirm(false);
    // generate a unique flow id for cross-device auto-login (persist to localStorage so it survives reload)
    try {
      const id = (typeof crypto !== 'undefined' && (crypto as any).randomUUID) ? (crypto as any).randomUUID() : `flow_${Math.random().toString(36).slice(2,12)}`;
      setRegFlowId(id);
      try { localStorage.setItem('registrationFlowId', id); } catch {}
    } catch {}
  };

  const closeRegister = () => {
    setIsRegisterOpen(false);
    setIsRegSubmitting(false);
  };

  // Polling helpers for verification session
  const stopVerificationPolling = () => {
    try {
      if (pollingRef.current) window.clearInterval(pollingRef.current);
    } catch {}
    pollingRef.current = null;
    setIsPollingVerification(false);
  };
  isPollingVerification;
  const startVerificationPolling = (flowId: string) => {
    stopVerificationPolling();
    setIsPollingVerification(true);
    let attempts = 0;
    const intervalId = window.setInterval(async () => {
      attempts += 1;
      try {
        const res = await fetch(`${API_BASE_URL}/api/user/verification/session/${flowId}`);
        if (!res.ok) return;
        const data = await res.json().catch(() => null);
        if (data?.success && data.accessToken && data.refreshToken) {
          try {
            localStorage.setItem('accessToken', data.accessToken);
            localStorage.setItem('refreshToken', data.refreshToken);
            if (data.user) {
              localStorage.setItem('userData', JSON.stringify(data.user));
              try {
                const name = data.user.firstname || data.user.firstName || data.user.name || null;
                setCurrentUserName(name);
                setIsAdmin(Boolean(data.user.role === 'admin'));
              } catch {}
            }
          } catch (e) { /* ignore */ }
          stopVerificationPolling();
          try { localStorage.removeItem('registrationFlowId'); } catch {}
          // close registration modals and mark success as consumed
          setIsRegSuccessOpen(false);
          setIsRegisterOpen(false);
          // dispatch a storage event so other listeners update immediately
          try { window.dispatchEvent(new StorageEvent('storage', { key: 'accessToken', newValue: data.accessToken } as any)); } catch {}
          return;
        }
      } catch (err) {
        // ignore transient errors
      }
      // stop after ~60s attempts
      if (attempts >= 30) stopVerificationPolling();
    }, 2000);
    pollingRef.current = intervalId as unknown as number;
  };

  // Cleanup polling on unmount
  useEffect(() => {
    return () => stopVerificationPolling();
  }, []);

  const onContinueToSignIn = () => {
    setIsRegSuccessOpen(false);
    openSignIn();
  };

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) newErrors.email = 'Email is required.';
    else if (!emailRegex.test(email)) newErrors.email = 'Enter a valid email address.';

    if (!password) newErrors.password = 'Password is required.';
    else if (password.length < 6) newErrors.password = 'Password must be at least 6 characters.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resendVerificationEmail = async () => {
    // Get email from temp storage to prevent manipulation
    const storedEmail = localStorage.getItem('tempEmailLogin');
    if (!storedEmail) {
      setErrors((prev) => ({ ...prev, form: 'Email not found. Please try logging in again.' }));
      return;
    }

    setIsResendingVerification(true);
    setResendSuccess(false);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/resend-verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: storedEmail, flowId: regFlowId || localStorage.getItem('registrationFlowId') }),
      });
      
      const data = await response.json();
      
      if (!response.ok || !data?.success) {
        const message = data?.message || 'Failed to resend verification email.';
        setErrors((prev) => ({ ...prev, form: message }));
      } else {
        setResendSuccess(true);
        // Set 60-second cooldown
        const expiresAt = Date.now() + 60000; // 60 seconds
        try {
          localStorage.setItem('resendVerificationCooldown', JSON.stringify({ expiresAt }));
        } catch {}
        setResendCooldown(60);
      }
    } catch (error) {
      setErrors((prev) => ({ ...prev, form: 'Failed to resend verification email. Please try again.' }));
    } finally {
      setIsResendingVerification(false);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsSubmitting(true);
    
    // Store temp email for potential verification resend
    try {
      localStorage.setItem('tempEmailLogin', email);
    } catch {}
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok || !data?.success || !data?.accessToken) {
        const message = data?.message || 'Invalid credentials. Please try again.';
        setErrors((prev) => ({ ...prev, form: message }));
      } else {
          localStorage.setItem('accessToken', data.accessToken);
          if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
          // Attempt same-tab merge of guest_cart before reload to avoid
          // in-flight requests being cancelled by navigation (fixes Edge/localhost timing)
          try {
            const raw = localStorage.getItem('guest_cart');
            if (raw) {
              const guestItems = JSON.parse(raw) as Array<{ _id: string; quantity: number; price?: number }>;
              if (Array.isArray(guestItems) && guestItems.length > 0) {
                // Fetch current server cart map
                try {
                  const res = await fetchWithRefresh(`${API_BASE_URL}/protected/view-cart`, { method: 'GET', headers: { Accept: 'application/json' } });
                  let serverMap = new Map<string, { quantity: number }>();
                  if (res.ok) {
                    const d = await res.json().catch(() => ({}));
                    const serverCart = Array.isArray(d?.cart) ? d.cart : [];
                    for (const ci of serverCart) {
                      const pid = typeof ci.item === 'string' ? ci.item : (ci.item as any)?._id;
                      if (!pid) continue;
                      serverMap.set(pid, { quantity: ci.quantity });
                    }
                  }

                  let mergedCount = 0;
                  let mergedTotal = 0;
                  for (const g of guestItems) {
                    try {
                      const existing = serverMap.get(g._id);
                      if (existing) {
                        const newQty = (existing.quantity || 0) + (g.quantity || 0);
                        await fetchWithRefresh(`${API_BASE_URL}/protected/update-cart-item/${g._id}`, {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                          body: JSON.stringify({ quantity: newQty }),
                        });
                        mergedCount += g.quantity || 0;
                        mergedTotal += (g.price || 0) * (g.quantity || 0);
                      } else {
                        await fetchWithRefresh(`${API_BASE_URL}/protected/add-to-cart`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                          body: JSON.stringify({ productId: g._id, quantity: g.quantity || 1 }),
                        });
                        mergedCount += g.quantity || 0;
                        mergedTotal += (g.price || 0) * (g.quantity || 0);
                      }
                    } catch {
                      // best-effort; continue
                    }
                  }
                  // Clear guest cart now that we've attempted merge in this tab
                  try { localStorage.removeItem('guest_cart'); } catch {}
                  try { window.dispatchEvent(new CustomEvent('guest_cart_updated')); } catch {}
                  try { localStorage.setItem('guest_cart_merged', JSON.stringify({ count: mergedCount, total: mergedTotal })); } catch {}
                } catch {}
              }
            }
          } catch {}

          closeSignIn();
          // Refresh landing page to reflect logged-in state
          window.location.reload();
      }
    } catch (err) {
      setErrors((prev) => ({ ...prev, form: 'Login failed. Please try again.' }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const openUserMenuWithDelay = () => {
    if (hoverCloseTimer) {
      clearTimeout(hoverCloseTimer);
      hoverCloseTimer = null;
    }
    if (hoverOpenTimer) clearTimeout(hoverOpenTimer);
    hoverOpenTimer = window.setTimeout(() => setUserMenuOpen(true), 100);
  };
  const closeUserMenuWithDelay = () => {
    if (hoverOpenTimer) {
      clearTimeout(hoverOpenTimer);
      hoverOpenTimer = null;
    }
    if (hoverCloseTimer) clearTimeout(hoverCloseTimer);
    hoverCloseTimer = window.setTimeout(() => setUserMenuOpen(false), 120);
  };
  const onUserAreaFocus = () => setUserMenuOpen(true);
  const onUserAreaBlur: React.FocusEventHandler<HTMLDivElement> = (e) => {
    const next = e.relatedTarget as HTMLElement | null;
    const isInside = next && e.currentTarget.contains(next);
    if (!isInside) setUserMenuOpen(false);
  };
  const openLogoutConfirm = () => setLogoutConfirmOpen(true);
  const closeLogoutConfirm = () => setLogoutConfirmOpen(false);

  const onConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        await fetch(`${API_BASE_URL}/api/user/logout`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: refreshToken })
        });
      }
    } catch {}
    finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('userData');
      setCurrentUserName(null);
      setUserMenuOpen(false);
      closeLogoutConfirm();
      setIsLoggingOut(false);
      window.location.href = '/';
    }
  };

  const handleIdUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setUploadIdError('Please select a valid image file.');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setUploadIdError('File size must be less than 5MB.');
      return;
    }

    setIsUploadingId(true);
    setUploadIdError(null);
    setUploadSuccess(false);
    setUploadProgress(0);

    const REFRESH_URL = `${API_BASE_URL}/api/user/token`;

    // Helper: refresh access token once if needed
    const refreshAccessToken = async (): Promise<string | null> => {
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) return null;
        const res = await fetch(REFRESH_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data?.accessToken) {
          localStorage.setItem('accessToken', data.accessToken);
          if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
          return data.accessToken as string;
        }
      } catch {}
      return null;
    };

    // Helper: XHR upload with real progress; maps raw upload bytes to overall 30..100 range
    const uploadWithProgress = (base64: string, token: string): Promise<Response> => {
      return new Promise((resolve, reject) => {
        try {
          const xhr = new XMLHttpRequest();
          const url = `${API_BASE_URL}/protected/upload-id-card`;
          xhr.open('POST', url, true);
          xhr.setRequestHeader('Content-Type', 'application/json');
          if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);

          // Reading complete, begin real upload progress (overall 30%..99%)
          xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) {
              const overall = 30 + (e.loaded / e.total) * 69; // reserve final jump for completion
              setUploadProgress(Math.min(99, Math.round(overall)));
            } else {
              // If browser cannot compute, increment smoothly until near completion
              setUploadProgress((prev) => (prev < 95 ? prev + 1 : prev));
            }
          };

          xhr.onerror = () => reject(new Error('Network error'));
          xhr.onabort = () => reject(new Error('Upload aborted'));

          xhr.onreadystatechange = async () => {
            if (xhr.readyState !== 4) return;
            // Finalize progress
            if (xhr.status >= 200 && xhr.status < 300) {
              setUploadProgress(100);
              resolve(new Response(xhr.responseText, { status: xhr.status, statusText: xhr.statusText }));
            } else if (xhr.status === 401 || xhr.status === 403) {
              // Will handle retry outside
              resolve(new Response(xhr.responseText, { status: xhr.status, statusText: xhr.statusText }));
            } else {
              resolve(new Response(xhr.responseText, { status: xhr.status, statusText: xhr.statusText }));
            }
          };

          const body = JSON.stringify({ idCard: base64 });
          xhr.send(body);
        } catch (err) {
          reject(err);
        }
      });
    };

    try {
      // Convert file to base64 with actual read progress (0..30)
      const reader = new FileReader();

      reader.onprogress = (e) => {
        if (e.lengthComputable) {
          // Map file read bytes to 0..30% of the bar
          const readPct = Math.round((e.loaded / e.total) * 30);
          setUploadProgress(readPct);
        }
      };

      reader.onload = async () => {
        const base64String = reader.result as string;
  // Ensure we start upload phase at at least 30%
  setUploadProgress((p) => (p < 30 ? 30 : p));

        const token = localStorage.getItem('accessToken') || '';
        let resp = await uploadWithProgress(base64String, token);

        // If unauthorized, try refresh once and retry
        if (resp.status === 401 || resp.status === 403) {
          const newToken = await refreshAccessToken();
          if (newToken) {
            resp = await uploadWithProgress(base64String, newToken);
          }
        }

        if (resp.ok) {
          setUploadProgress(100); // final completion
          setUploadSuccess(true);
          setTimeout(() => {
            setIsUploadingId(false);
            setUploadProgress(0);
            setUploadSuccess(false);
            event.target.value = '';
          }, 2000);
        } else {
          let message = 'Failed to upload ID. Please try again.';
          try {
            const json = await resp.json();
            if (json?.message) message = json.message;
          } catch {}
          setUploadIdError(message);
          setIsUploadingId(false);
          setUploadProgress(0);
        }
      };

      reader.onerror = () => {
        setUploadIdError('Failed to read file. Please try again.');
        setIsUploadingId(false);
        setUploadProgress(0);
      };

      reader.readAsDataURL(file);
    } catch (error) {
      setUploadIdError('Failed to upload ID. Please try again.');
      setIsUploadingId(false);
      setUploadProgress(0);
    }
  };

  const triggerFileInput = () => {
    const fileInput = document.getElementById('id-upload-input') as HTMLInputElement;
    fileInput?.click();
  };

  const validateRegister = () => {
    const newErrors: { email?: string; contact?: string; firstName?: string; lastName?: string; dob?: string; password?: string; confirmPassword?: string; terms?: string; form?: string } = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!regEmail.trim()) newErrors.email = 'Email is required.';
    else if (!emailRegex.test(regEmail)) newErrors.email = 'Enter a valid email address.';

    if (!regContact) newErrors.contact = 'Contact number is required.';
    else if (!isValidPhoneNumber(regContact)) newErrors.contact = 'Enter a valid phone number.';

    if (!regFirstName.trim()) newErrors.firstName = 'First name is required.';
    if (!regLastName.trim()) newErrors.lastName = 'Last name is required.';

    if (!regDob) newErrors.dob = 'Date of birth is required.';
    else {
      const birth = new Date(regDob);
      const today = new Date();
      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
      if (isNaN(age)) newErrors.dob = 'Enter a valid date.';
      else if (age < 18) newErrors.dob = 'You must be 18+ to register.';
    }

    if (!regPassword) newErrors.password = 'Password is required.';
    else if (regPassword.length < 6) newErrors.password = 'Password must be at least 6 characters.';
    else if (regStrength === 'weak' || !regStrength) newErrors.password = 'Password must be at least medium strength.';

    if (!regConfirmPassword) newErrors.confirmPassword = 'Confirm your password.';
    else if (regConfirmPassword !== regPassword) newErrors.confirmPassword = 'Passwords do not match.';

    if (!regTermsAccepted) newErrors.terms = 'You must accept the Terms & Conditions to register.';

    // Require ID upload during registration
    if (!regIdBase64) newErrors.form = 'Valid ID is required to register. Please upload a valid image.';

    setRegErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onRegIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRegIdError(null);
    const file = e.target.files?.[0] ?? null;
    regIdFile;
    setRegIdFile(file);
    setRegIdBase64(null);
    setRegIdPreview(null);

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setRegIdError('Please upload an image file for your ID.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setRegIdError('ID file must be smaller than 5MB.');
      return;
    }

    // Convert to base64 for inclusion in registration payload
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setRegIdBase64(base64);
      setRegIdPreview(base64);
    };
    reader.onerror = () => setRegIdError('Failed to read ID file. Please try again.');
    reader.readAsDataURL(file);
  };

  const onRegIdDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsRegDragOver(false);
    const file = (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) || null;
    if (!file) return;
    // emulate the same path as onRegIdChange
    const fakeEvent = { target: { files: [file] } } as unknown as React.ChangeEvent<HTMLInputElement>;
    onRegIdChange(fakeEvent);
  };

  const onRegDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsRegDragOver(true);
  };

  const onRegDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsRegDragOver(false);
  };

  const removeRegId = () => {
    setRegIdFile(null);
    setRegIdBase64(null);
    setRegIdPreview(null);
    setRegIdError(null);
    // Reset native input value if present
    try { const el = document.getElementById('reg-id') as HTMLInputElement; if (el) el.value = ''; } catch {}
  };

  const onRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateRegister()) return;
    setIsRegSubmitting(true);
    try {
      const payload = buildRegistrationPayload({
        email: regEmail,
        password: regPassword,
        contact: regContact || '',
        firstname: regFirstName,
        middlename: regMiddleName || undefined,
        lastname: regLastName,
        dateofbirth: regDob,
        idCard: regIdBase64 || undefined,
        registrationFlowId: regFlowId || localStorage.getItem('registrationFlowId') || undefined,
      });

      const response = await fetch(`${API_BASE_URL}/api/user/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok || !data?.success) {
        const message = data?.message || 'Registration failed. Please try again.';
        setRegErrors((prev) => ({ ...prev, form: message }));
      } else {
        const { data: user } = data;
        if (user) {
          const { password, ...userSafe } = user;
          localStorage.setItem('userData', JSON.stringify(userSafe));
        }
        closeRegister();
        setIsRegSuccessOpen(true);
        // if we have a flow id, start polling the verification session so the originator device can auto-login
        const flowToUse = regFlowId || localStorage.getItem('registrationFlowId');
        if (flowToUse) startVerificationPolling(flowToUse);
      }
    } catch (err) {
      const message = (err as Error)?.message || 'Registration failed. Please try again.';
      setRegErrors((prev) => ({ ...prev, form: message }));
    } finally {
      setIsRegSubmitting(false);
    }
  };

  return (
    <>
      <motion.header
        className={`global-header ${isScrolled ? 'scrolled' : ''}`}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <div className="header-container">
          <div className="header-content">
            {/* Logo and Brand */}
            <div className="header-brand">
              <a href="/" className="header-logo-link" aria-label="Go to home">
                <LazyLoadImage 
                  src={logo} 
                  alt="DrinkAll Logo" 
                  className="header-logo" 
                  effect="blur" 
                />
              </a>
              <div className="brand-text">
                <span className="brand-name">DrinkAll</span>
                <span className="brand-subtitle">Wine and Liquor</span>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="header-nav desktop-nav" role="navigation" aria-label="Main navigation">
              <ul className="nav-links">
                <li>
                  <a
                    href="/shop"
                    className={`nav-link ${pathname === '/shop' ? 'active' : ''}`}
                    aria-current={pathname === '/shop' ? 'page' : undefined}
                  >
                    <FiShoppingBag size={16} />
                    <span className="nav-text">Shop</span>
                  </a>
                </li>
                <li>
                  <a
                    href="/blogs"
                    className={`nav-link ${pathname === '/blogs' ? 'active' : ''}`}
                    aria-current={pathname === '/blogs' ? 'page' : undefined}
                  >
                    <FiBook size={16} />
                    <span className="nav-text">Blogs</span>
                  </a>
                </li>
                <li>
                  <a
                    href="/mini-game"
                    className={`nav-link ${pathname === '/mini-game' ? 'active' : ''}`}
                    aria-current={pathname === '/mini-game' ? 'page' : undefined}
                  >
                    <IoGameControllerOutline size={16} />
                    <span className="nav-text">Mini Game</span>
                  </a>
                </li>
                <li>
                  <a
                    href="/raffles"
                    className={`nav-link ${pathname === '/raffles' ? 'active' : ''}`}
                    aria-current={pathname === '/raffles' ? 'page' : undefined}
                  >
                      <FaTicketAlt size={16} />
                    <span className="nav-text">Raffles</span>
                  </a>
                </li>
              </ul>
            </nav>

            {/* Header Actions */}
            <div className="header-actions">
              {/* Cart icon with dynamic badge */}
              <a href="/cart" className="cart-icon-link desktop-only" aria-label="View cart">
                <IoCartOutline size={18} />
                {cartItemCount > 0 && <span className="cart-badge">{cartItemCount}</span>}
              </a>

              {/* User Menu or Sign In */}
              {currentUserName ? (
                <div
                  className={`user-menu ${userMenuOpen ? 'open' : ''} desktop-only`}
                  onMouseEnter={openUserMenuWithDelay}
                  onMouseLeave={closeUserMenuWithDelay}
                  onFocus={onUserAreaFocus}
                  onBlur={onUserAreaBlur}
                >
                  <button
                    className="user-button"
                    aria-haspopup="menu"
                    aria-expanded={userMenuOpen}
                    aria-controls="user-menu-dropdown"
                    aria-label={`User menu for ${currentUserName}`}
                  >
                    <FiUser size={16} />
                    <span className="user-name">{currentUserName}</span>
                  </button>
                  {userMenuOpen && (
                    <div
                      id="user-menu-dropdown"
                      className="user-menu-dropdown"
                      role="menu"
                      aria-label="User menu"
                    >
                      <a className="menu-item" role="menuitem" href="/purchases">
                        <span className="user-menu-icon">
                          <BiPurchaseTagAlt size={16} />
                        </span>
                        <span>My Purchases</span>
                      </a>
                      <button className="menu-item" role="menuitem" onClick={triggerFileInput} disabled={isUploadingId}>
                        <span className="user-menu-icon">
                          <FiUpload size={16} />
                        </span>
                        <span>{isUploadingId ? 'Uploading...' : 'Re-Upload ID'}</span>
                      </button>
                      {isAdmin && (
                        <a className="menu-item" role="menuitem" href="/admin">
                          <span className="user-menu-icon">
                            <GrUserAdmin size={16} />
                          </span>
                          <span>Admin Dashboard</span>
                        </a>
                      )}
                      <button className="menu-item logout" role="menuitem" onClick={openLogoutConfirm}>
                        <span className="user-menu-icon">
                          <BiLogOut size={16} />
                        </span>
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                 <button className="sign-in-button desktop-only" onClick={openSignIn}>
                   Sign In
                 </button>
               )}

              {/* Hidden file input for ID upload */}
              <input
                id="id-upload-input"
                type="file"
                accept="image/*"
                onChange={handleIdUpload}
                style={{ display: 'none' }}
              />

              {/* Upload error display */}
              {uploadIdError && (
                <div className="upload-error-toast">
                  <span>{uploadIdError}</span>
                  <button onClick={() => setUploadIdError(null)} aria-label="Close error">
                    <IoIosClose size={16} />
                  </button>
                </div>
              )}

              {/* Mobile Menu Toggle */}
              <button 
                className={`mobile-menu-button ${navOpen ? 'active' : ''}`} 
                aria-label="Toggle navigation menu"
                aria-expanded={navOpen}
                aria-controls="mobile-nav"
                onClick={toggleMenu}
              >
                {navOpen ? <IoIosClose size={24} /> : <FiMenu size={22} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <nav 
          id="mobile-nav"
          className={`mobile-nav ${navOpen ? 'open' : ''}`}
          role="navigation" 
          aria-label="Mobile navigation"
          aria-hidden={!navOpen}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button 
            className="mobile-nav-close"
            onClick={() => setNavOpen(false)}
            aria-label="Close mobile menu"
          >
            <IoIosClose size={24} />
          </button>
          <ul className="mobile-nav-links">
            <li>
              <a
                href="/shop"
                className={`mobile-nav-link ${pathname === '/shop' ? 'active' : ''}`}
                onClick={() => setNavOpen(false)}
                aria-current={pathname === '/shop' ? 'page' : undefined}
              >
                <FiShoppingBag size={16} />
                <span className="nav-text">Shop</span>
              </a>
            </li>
            <li>
              <a
                href="/blogs"
                className={`mobile-nav-link ${pathname === '/blogs' ? 'active' : ''}`}
                onClick={() => setNavOpen(false)}
                aria-current={pathname === '/blogs' ? 'page' : undefined}
              >
                <FiBook size={16} />
                <span className="nav-text">Blogs</span>
              </a>
            </li>
            <li>
              <a
                href="/mini-game"
                className={`mobile-nav-link ${pathname === '/mini-game' ? 'active' : ''}`}
                onClick={() => setNavOpen(false)}
                aria-current={pathname === '/mini-game' ? 'page' : undefined}
              >
                <IoGameControllerOutline size={16} />
                <span className="nav-text">Mini Game</span>
              </a>
            </li>
            <li>
              <a
                href="/raffles"
                className={`mobile-nav-link ${pathname === '/raffles' ? 'active' : ''}`}
                onClick={() => setNavOpen(false)}
                aria-current={pathname === '/raffles' ? 'page' : undefined}
              >
                <FaTicketAlt size={16} />
                <span className="nav-text">Raffles</span>
              </a>
            </li>
          </ul>
          <div className="mobile-user-section">
            {currentUserName ? (
              <div className="mobile-user-menu">
                <div className="mobile-user-info">
                  <FiUser size={16} />
                  <span>{currentUserName}</span>
                </div>
                <a href="/cart" className="mobile-cart-link" onClick={() => setNavOpen(false)}>
                  <IoCartOutline size={18} />
                  <span>Cart</span>
                  {cartItemCount > 0 && <span className="mobile-cart-badge">{cartItemCount}</span>}
                </a>
                <a className="mobile-menu-item" href="/purchases" onClick={() => setNavOpen(false)}>
                  <BiPurchaseTagAlt size={16} />
                  <span>My Purchases</span>
                </a>
                <button className="mobile-menu-item" onClick={() => { triggerFileInput(); setNavOpen(false); }} disabled={isUploadingId}>
                  <FiUpload size={16} />
                  <span>{isUploadingId ? 'Uploading...' : 'Re-Upload ID'}</span>
                </button>
                {isAdmin && (
                  <a className="mobile-menu-item" href="/admin" onClick={() => setNavOpen(false)}>
                    <GrUserAdmin size={16} />
                    <span>Admin Dashboard</span>
                  </a>
                )}
                <button className="mobile-menu-item logout" onClick={() => { openLogoutConfirm(); setNavOpen(false); }}>
                  <BiLogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <>
                <a href="/cart" className="mobile-cart-link" onClick={() => setNavOpen(false)}>
                  <IoCartOutline size={18} />
                  <span>Cart</span>
                  {cartItemCount > 0 && <span className="mobile-cart-badge">{cartItemCount}</span>}
                </a>
                <button className="mobile-sign-in-button" onClick={() => { openSignIn(); setNavOpen(false); }}>
                  Sign In
                </button>
              </>
            )}
          </div>
        </nav>
      </motion.header>

      {/* Upload Progress Modal */}
      <AnimatePresence>
        {isUploadingId && (
          <motion.div 
            className="upload-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className="upload-modal-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", duration: 0.5 }}
            >
              <div className="upload-icon-container">
                {uploadSuccess ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                  >
                    <svg className="upload-success-icon" viewBox="0 0 52 52">
                      <circle className="upload-success-circle" cx="26" cy="26" r="25" fill="none"/>
                      <path className="upload-success-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
                    </svg>
                  </motion.div>
                ) : (
                  <div className="upload-spinner">
                    <FiUpload size={32} />
                  </div>
                )}
              </div>
              
              <h3 className="upload-modal-title">
                {uploadSuccess ? 'Upload Complete!' : 'Uploading ID...'}
              </h3>
              
              {!uploadSuccess && (
                <>
                          <div className="upload-progress-bar">
                            <motion.div 
                              className="upload-progress-fill"
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: uploadProgress / 100 }}
                              transition={{ duration: 0.2, ease: 'easeOut' }}
                            />
                          </div>
                  <p className="upload-progress-text">{uploadProgress}%</p>
                </>
              )}
              
              {uploadSuccess && (
                <p className="upload-success-text">Your ID has been uploaded successfully!</p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Overlay */}
      {navOpen && (
        <div 
          className="mobile-overlay active"
          onClick={() => setNavOpen(false)}
          aria-hidden="true"
        />
      )}

    {isSignInOpen && (
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeSignIn();
        }}
      >
        <motion.div
          className="modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="signin-title"
          initial={{ scale: 0.95, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <div className="modal-header">
            <div className="modal-title-wrap">
              <LazyLoadImage src={yellowLogo} alt="DrinkAll" className="modal-logo" effect="blur" />
              <h3 id="signin-title" className="modal-title">Sign In</h3>
            </div>
            <button className="close-button" aria-label="Close sign-in" onClick={closeSignIn}>
              <IoIosClose size={24} />
            </button>
          </div>
          <form className="modal-body" onSubmit={onSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <div className="input-wrapper">
                <span className="input-icon" aria-hidden="true"><FiMail /></span>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`input ${errors.email ? 'input-error' : ''}`}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  required
                />
              </div>
              {errors.email && (
                <div id="email-error" className="error-text">{errors.email}</div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrapper">
                <span className="input-icon" aria-hidden="true"><FiLock /></span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`input ${errors.password ? 'input-error' : ''}`}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  required
                />
                <button
                  type="button"
                  className="visibility-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <BiShow /> : <BiHide />}
                </button>
              </div>
              {errors.password && (
                <div id="password-error" className="error-text">{errors.password}</div>
              )}
            </div>

            <div className="forgot-password-link">
              <a href="/forgot-password" className="link">Forgot Password?</a>
            </div>

            

            {errors.form && (
              <div className="error-banner-with-action" role="alert">
                <span className="error-text-inline">{errors.form}</span>
                {(errors.form.toLowerCase().includes('verif') || errors.form.toLowerCase().includes('email')) && (
                  <button 
                    type="button"
                    className="resend-verification-button"
                    onClick={resendVerificationEmail}
                    disabled={resendCooldown > 0 || isResendingVerification}
                  >
                    {isResendingVerification 
                      ? 'Sending...' 
                      : resendCooldown > 0 
                        ? `Wait ${resendCooldown}s` 
                        : 'Resend Verification'}
                  </button>
                )}
              </div>
            )}

            {resendSuccess && (
              <div className="success-text" role="status">
                Verification email sent! Check your inbox.
              </div>
            )}

            <div className="modal-actions">
              <button type="submit" className="submit-button" disabled={isSubmitting}>
                {isSubmitting ? 'Signing in…' : 'Sign In'}
              </button>
            </div>
            <div className="modal-footer">
              <div className="signup-text">
                Need an account? <button type="button" className="link" onClick={openRegister}>Sign up</button>
              </div>
            </div>
          </form>
        </motion.div>
      </motion.div>
    )}
    {logoutConfirmOpen && (
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => { if (e.target === e.currentTarget) closeLogoutConfirm(); }}
      >
        <motion.div
          className="modal modal-confirm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-title"
          initial={{ scale: 0.95, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <div className="modal-body">
            <h3 id="logout-title" className="confirm-title">Are you sure you want to logout?</h3>
            <p className="confirm-message">You will need to sign in again to access your account.</p>
            <div className="confirm-actions">
              <button type="button" className="button-ghost" onClick={closeLogoutConfirm} disabled={isLoggingOut}>Cancel</button>
              <button type="button" className="button-danger" onClick={onConfirmLogout} disabled={isLoggingOut}>
                {isLoggingOut ? (
                  <>
                    <span className="button-spinner" style={{ marginRight: 6 }}></span>
                    Logging out...
                  </>
                ) : (
                  <>
                    <BiLogOut style={{ marginRight: 6 }} /> Confirm
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    )}
    {isRegSuccessOpen && (
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="modal modal-success"
          role="dialog"
          aria-modal="true"
          aria-labelledby="success-title"
          initial={{ scale: 0.95, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <div className="modal-body success-body">
            <svg className="checkmark" viewBox="0 0 52 52" aria-hidden="true">
              <circle className="checkmark__circle" cx="26" cy="26" r="25" fill="none" />
              <path className="checkmark__check" fill="none" d="M14 27l7 7 16-16" />
            </svg>
            <h3 id="success-title" className="success-title">Verification Email Sent</h3>
            <p className="success-message">Your account has been created. Please verify your email to complete the registration.</p>
            <div className="modal-actions">
              <button type="button" className="submit-button" onClick={onContinueToSignIn}>
                Continue to Sign In
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    )}
    {isRegisterOpen && (
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeRegister();
        }}
      >
        <motion.div
          className="modal modal-register"
          role="dialog"
          aria-modal="true"
          aria-labelledby="signup-title"
          initial={{ scale: 0.95, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <div className="modal-header">
            <div className="modal-title-wrap">
              <LazyLoadImage src={yellowLogo} alt="DrinkAll" className="modal-logo" effect="blur" />
              <h3 id="signup-title" className="modal-title">Create Account</h3>
            </div>
            <button className="back-button" aria-label="Back to sign in" onClick={() => { setIsRegisterOpen(false); openSignIn(); }}>
              <IoMdArrowRoundBack size={22} />
            </button>
          </div>
          <form className="modal-body" onSubmit={onRegisterSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="reg-email">Email</label>
              <div className="input-wrapper">
                <span className="input-icon" aria-hidden="true"><FiMail /></span>
                <input id="reg-email" type="email" placeholder="you@example.com" value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className={`input ${regErrors.email ? 'input-error' : ''}`}
                  aria-invalid={!!regErrors.email} aria-describedby={regErrors.email ? 'reg-email-error' : undefined} required />
              </div>
              {regErrors.email && (<div id="reg-email-error" className="error-text">{regErrors.email}</div>)}
            </div>

            <div className="form-group">
              <label htmlFor="reg-contact">Contact No.</label>
              <div className="input-wrapper">
                <PhoneInput
                  id="reg-contact"
                  placeholder="Enter phone number"
                  value={regContact}
                  onChange={setRegContact}
                  defaultCountry="PH"
                  international
                  className={`phone-input ${regErrors.contact ? 'input-error' : ''}`}
                  aria-invalid={!!regErrors.contact}
                  aria-describedby={regErrors.contact ? 'reg-contact-error' : undefined}
                  required
                />
              </div>
              {regErrors.contact && (<div id="reg-contact-error" className="error-text">{regErrors.contact}</div>)}
            </div>

            <div className="form-group">
              <label htmlFor="reg-first">First Name</label>
              <input id="reg-first" type="text" placeholder="First name" value={regFirstName}
                onChange={(e) => setRegFirstName(e.target.value.replace(/[^a-zA-Z\s]/g, ''))}
                className={`input ${regErrors.firstName ? 'input-error' : ''}`}
                aria-invalid={!!regErrors.firstName} aria-describedby={regErrors.firstName ? 'reg-first-error' : undefined} required />
              {regErrors.firstName && (<div id="reg-first-error" className="error-text">{regErrors.firstName}</div>)}
            </div>

            <div className="form-group">
              <label htmlFor="reg-middle">Middle Name (optional)</label>
              <input id="reg-middle" type="text" placeholder="Middle name" value={regMiddleName}
                onChange={(e) => setRegMiddleName(e.target.value.replace(/[^a-zA-Z\s]/g, ''))} className="input" />
            </div>

            <div className="form-group">
              <label htmlFor="reg-last">Last Name</label>
              <input id="reg-last" type="text" placeholder="Last name" value={regLastName}
                onChange={(e) => setRegLastName(e.target.value.replace(/[^a-zA-Z\s]/g, ''))}
                className={`input ${regErrors.lastName ? 'input-error' : ''}`}
                aria-invalid={!!regErrors.lastName} aria-describedby={regErrors.lastName ? 'reg-last-error' : undefined} required />
              {regErrors.lastName && (<div id="reg-last-error" className="error-text">{regErrors.lastName}</div>)}
            </div>

            <div className="form-group">
              {/* Address removed from registration — shipping addresses are managed separately in Checkout */}
            </div>

            <div className="form-group">
              <label htmlFor="reg-dob">Date of Birth</label>
              <input id="reg-dob" type="date" value={regDob}
                onChange={(e) => setRegDob(e.target.value)}
                className={`input ${regErrors.dob ? 'input-error' : ''}`}
                aria-invalid={!!regErrors.dob} aria-describedby={regErrors.dob ? 'reg-dob-error' : undefined} required />
              {regErrors.dob && (<div id="reg-dob-error" className="error-text">{regErrors.dob}</div>)}
            </div>

            <div className="form-group">
              <label htmlFor="reg-password">Password</label>
              <div className="input-wrapper">
                <span className="input-icon" aria-hidden="true"><FiLock /></span>
                <input id="reg-password" type={showRegPassword ? 'text' : 'password'} placeholder="Create a password" value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className={`input ${regErrors.password ? 'input-error' : ''}`}
                  aria-invalid={!!regErrors.password} aria-describedby={regErrors.password ? 'reg-password-error' : undefined} required />
                <button
                  type="button"
                  className="visibility-toggle"
                  onClick={() => setShowRegPassword((prev) => !prev)}
                  aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                >
                  {showRegPassword ? <BiShow /> : <BiHide />}
                </button>
              </div>
              <div className="password-strength" aria-live="polite">
                <div className="strength-bar">
                  <span className={`strength-segment ${regStrength === 'weak' ? 'active weak' : ''}`}></span>
                  <span className={`strength-segment ${regStrength === 'medium' ? 'active medium' : ''}`}></span>
                  <span className={`strength-segment ${regStrength === 'strong' ? 'active strong' : ''}`}></span>
                </div>
                <div className={`strength-label ${regStrength || ''}`}>
                  {regStrength ? (regStrength === 'weak' ? 'Weak' : regStrength === 'medium' ? 'Medium' : 'Strong') : 'Enter a password'}
                </div>
              </div>
              {regErrors.password && (<div id="reg-password-error" className="error-text">{regErrors.password}</div>)}
            </div>

            <div className="form-group">
              <label htmlFor="reg-confirm">Confirm Password</label>
              <div className="input-wrapper">
                <span className="input-icon" aria-hidden="true"><FiLock /></span>
                <input id="reg-confirm" type={showRegConfirm ? 'text' : 'password'} placeholder="Confirm your password" value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  className={`input ${regErrors.confirmPassword ? 'input-error' : ''}`}
                  aria-invalid={!!regErrors.confirmPassword} aria-describedby={regErrors.confirmPassword ? 'reg-confirm-error' : undefined} required />
                <button
                  type="button"
                  className="visibility-toggle"
                  onClick={() => setShowRegConfirm((prev) => !prev)}
                  aria-label={showRegConfirm ? 'Hide password' : 'Show password'}
                >
                  {showRegConfirm ? <BiShow /> : <BiHide />}
                </button>
              </div>
              {regErrors.confirmPassword && (<div id="reg-confirm-error" className="error-text">{regErrors.confirmPassword}</div>)}
            </div>

            {/* ID upload (required) */}
            <div className="form-group">
              <label htmlFor="reg-id">Upload Valid ID (1 to 3 business days to verify)</label>
              <div
                className={`id-dropzone ${isRegDragOver ? 'drag-over' : ''} ${regIdError ? 'has-error' : ''}`}
                onDragOver={onRegDragOver}
                onDragLeave={onRegDragLeave}
                onDrop={onRegIdDrop}
                onClick={() => { const el = document.getElementById('reg-id') as HTMLInputElement; el?.click(); }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const el = document.getElementById('reg-id') as HTMLInputElement; el?.click(); } }}
                aria-describedby={regIdError ? 'reg-id-error' : undefined}
              >
                {!regIdPreview ? (
                  <div className="id-dropzone-inner">
                    <div className="id-drop-icon"><FiUpload size={28} /></div>
                    <div className="id-drop-text">
                      <strong>Drag & drop your valid ID</strong>
                      <div className="id-drop-sub">or click to browse — JPG, PNG &lt; 5MB</div>
                    </div>
                  </div>
                ) : (
                  <div className="id-preview">
                    <img src={regIdPreview} alt="Uploaded ID preview" className="id-preview-image" />
                    <div className="id-preview-actions">
                      <button type="button" className="button-ghost" onClick={() => { const el = document.getElementById('reg-id') as HTMLInputElement; el?.click(); }} aria-label="Replace ID">Replace</button>
                      <button type="button" className="button-danger" onClick={removeRegId} aria-label="Remove ID">Remove</button>
                    </div>
                  </div>
                )}

                {/* invisible native file input used for accessibility and selection */}
                <input id="reg-id" type="file" accept="image/*" onChange={onRegIdChange} style={{ display: 'none' }} />
              </div>

              {regIdError && (<div id="reg-id-error" className="error-text">{regIdError}</div>)}
            </div>

            {/* Terms & Conditions Acceptance */}
            <div className="form-group terms-acceptance">
              <label className="checkbox-label">
                <input 
                  type="checkbox" 
                  checked={regTermsAccepted}
                  onChange={(e) => setRegTermsAccepted(e.target.checked)}
                  className={regErrors.terms ? 'checkbox-error' : ''}
                />
                <span>
                  I agree to the{' '}
                  <button 
                    type="button" 
                    className="terms-link"
                    onClick={() => setIsTermsModalOpen(true)}
                  >
                    Terms & Conditions
                  </button>
                </span>
              </label>
              {regErrors.terms && (<div className="error-text">{regErrors.terms}</div>)}
            </div>

            {regErrors.form && <div className="error-text" role="alert">{regErrors.form}</div>}

            <div className="modal-actions">
              <button type="submit" className="submit-button" disabled={isRegSubmitting}>
                {isRegSubmitting ? 'Creating account…' : 'Sign Up'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    )}

    {/* Terms & Conditions Modal */}
    <TermsModal
      isOpen={isTermsModalOpen}
      onClose={() => setIsTermsModalOpen(false)}
      onAccept={() => {
        setRegTermsAccepted(true);
        setIsTermsModalOpen(false);
      }}
      showAcceptButton={true}
    />
    </>
  );
};

export default GlobalHeader;