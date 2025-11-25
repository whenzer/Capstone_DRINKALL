import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoBagCheckOutline } from 'react-icons/io5';
import { FiUpload } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import { useCart } from '../utils/cartContext';
import type { BackendCartItem, Product } from '../utils/cartContext';
import { formatMeasurement } from '../types/product';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import '../styles/checkout.css';

// --- Types ---
type Region = 'Luzon' | 'Visayas' | 'Mindanao';
type PaymentMethod = 'Card' | 'Cash on Delivery' | 'Pick Up';

interface ShippingAddress {
  street: string;
  city: string;
  province: string;
  region: Region;
  zipcode: string;
  country: string;
  latitude?: number;
  longitude?: number;
}

interface CheckoutRequest {
  selectedItems: string[];
  region: Region;
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
}

interface CheckoutBackendPayload {
  selectedItems: { cartId: string }[];
  region: Region;
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
}

interface CheckoutResponse {
  success: boolean;
  clientSecret?: string;
  orderId?: string;
  message?: string;
}

const STRIPE_PUBLIC_KEY = 'pk_test_51SI2g12KlHUrxPhAOi3G0DVoHfU55KMVlxVFTnlxwiflZMZIrXaVz2NCX5kuxPLNY24ORs3dHc1OOEl0vcl4LJLG00tyyI8T91';
const stripePromise = loadStripe(STRIPE_PUBLIC_KEY);

// J&T Express shipping rates from Manila (NCR) based on weight in kg and destination region
const shippingRates: Record<Region, { max: number; fee: number }[]> = {
  Luzon: [
    { max: 0.5, fee: 85 },
    { max: 1, fee: 115 },
    { max: 3, fee: 155 },
    { max: 4, fee: 200 },
    { max: 5, fee: 220 },
    { max: 6, fee: 255 },
    { max: 7, fee: 295 },
    { max: 8, fee: 335 },
    { max: 9, fee: 375 },
    { max: 10, fee: 415 }
  ],
  Visayas: [
    { max: 0.5, fee: 95 },
    { max: 1, fee: 165 },
    { max: 3, fee: 190 },
    { max: 4, fee: 280 },
    { max: 5, fee: 320 },
    { max: 6, fee: 375 },
    { max: 7, fee: 435 },
    { max: 8, fee: 495 },
    { max: 9, fee: 555 },
    { max: 10, fee: 615 }
  ],
  Mindanao: [
    { max: 0.5, fee: 100 },
    { max: 1, fee: 180 },
    { max: 3, fee: 200 },
    { max: 4, fee: 300 },
    { max: 5, fee: 370 },
    { max: 6, fee: 435 },
    { max: 7, fee: 505 },
    { max: 8, fee: 575 },
    { max: 9, fee: 645 },
    { max: 10, fee: 715 }
  ]
};

function calculateShippingFee(totalWeightInGrams: number, region: Region): number {
  const totalWeightKg = totalWeightInGrams / 1000;
  const rates = shippingRates[region];
  if (!rates) return 0;
  for (const tier of rates) {
    if (totalWeightKg <= tier.max) {
      return tier.fee;
    }
  }
  // Extrapolate for over 10kg
  const lastTier = rates[rates.length - 1];
  const secondLastTier = rates[rates.length - 2];
  const perKgRate = lastTier.fee - secondLastTier.fee;
  const excessKg = totalWeightKg - lastTier.max;
  return lastTier.fee + (excessKg * perKgRate);
}

function getCartItemId(ci: BackendCartItem): string {
  const p = typeof ci.item === 'object' ? (ci.item as Product) : undefined;
  const productId = p?._id || String(ci.item);
  return ci._id || productId;
}

const CardPaymentForm: React.FC<{
  clientSecret: string;
  onSuccess: (paymentIntentId?: string) => void;
  onError: (message: string) => void;
}> = ({ clientSecret, onSuccess, onError }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setIsSubmitting(true);
    try {
      elements.submit();
      const result = await stripe.confirmPayment({
        elements,
        clientSecret,
        redirect: 'if_required',
      });
      if (result.error) {
        onError(result.error.message || 'Payment failed');
      } else if (result.paymentIntent) {
        if (result.paymentIntent.status === 'succeeded') {
          onSuccess(result.paymentIntent.id);
        } else {
          onError(`Payment status: ${result.paymentIntent.status}`);
        }
      } else {
        onError('Payment could not be processed');
      }
    } catch (err) {
      onError((err as Error)?.message || 'Payment error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={onConfirmPayment} className="payment-form" aria-labelledby="payment-legend">
      <fieldset className="payment-fieldset">
        <legend id="payment-legend" className="section-legend">Card Details</legend>
        <div className="payment-element-wrapper">
          <PaymentElement options={{ layout: 'tabs' }} />
        </div>
        <button
          type="submit"
          className="pay-button"
          disabled={isSubmitting || !stripe || !elements}
          aria-busy={isSubmitting}
          aria-disabled={isSubmitting || !stripe || !elements}
        >
          {isSubmitting ? 'Processing…' : 'Pay Now'}
        </button>
      </fieldset>
    </form>
  );
};

const CheckoutPage: React.FC = () => {
  const { items, isLoading } = useCart();
  const [selectedCartIds, setSelectedCartIds] = useState<string[]>([]);
  const [region, setRegion] = useState<Region>('Luzon');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Card');
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    street: '',
    city: '',
    province: '',
    region: 'Luzon',
    zipcode: '',
    country: 'Philippines'
  });
  const [formErrors, setFormErrors] = useState<{ address?: string; items?: string; region?: string } | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<(ShippingAddress & { _id?: string; label?: string })[]>([]);
  const [selectedSavedAddressId, setSelectedSavedAddressId] = useState<string | null>(null);
  const [addressMode, setAddressMode] = useState<'select' | 'manual'>(() => 'manual');
  const [saveThisAddress, setSaveThisAddress] = useState(false);
  const [addressLabel, setAddressLabel] = useState<string>('');
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [existingOrderItems, setExistingOrderItems] = useState<{ name: string; quantity: number; price: number; image?: string }[] | null>(null);
  const [existingShippingFee, setExistingShippingFee] = useState<number | null>(null);
  const [existingTotalAmount, setExistingTotalAmount] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [existingOrderMode, setExistingOrderMode] = useState<boolean>(false);
  
  // ID Upload states
  const [isUploadingId, setIsUploadingId] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadIdError, setUploadIdError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [showIdUploadModal, setShowIdUploadModal] = useState(false);

  const [addressValidating, setAddressValidating] = useState(false);
  // Autocomplete states
  const [autoQuery, setAutoQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [activeSuggestion, setActiveSuggestion] = useState<number>(-1);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const isAuthenticated = !!localStorage.getItem('accessToken');
  const navigate = useNavigate();

  // Support paying an existing order: read params and localStorage payload
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const csParam = params.get('clientSecret');
      const oidParam = params.get('orderId');
      const modeParam = params.get('mode');
      setExistingOrderMode(modeParam === 'existing');
      if (csParam) setClientSecret(csParam);
      if (oidParam) setOrderId(oidParam);
      if (modeParam === 'existing') {
        const raw = localStorage.getItem('existingOrderPayment');
        if (raw) {
          const payload = JSON.parse(raw);
          if (typeof payload?.clientSecret === 'string') setClientSecret((prev) => prev || payload.clientSecret);
          if (typeof payload?.orderId === 'string') setOrderId((prev) => prev || payload.orderId);
          if (Array.isArray(payload?.items)) setExistingOrderItems(payload.items);
          if (typeof payload?.shippingFee === 'number') setExistingShippingFee(payload.shippingFee);
          if (typeof payload?.totalAmount === 'number') setExistingTotalAmount(payload.totalAmount);
        }
      } else {
        // Not paying an existing order, ensure we don't accidentally render stale existing order state
        setExistingOrderItems(null);
        setExistingShippingFee(null);
        setExistingTotalAmount(null);
      }
    } catch {}
  }, []);

  // In existing-order mode, fetch clientSecret if missing
  useEffect(() => {
    const createClientSecret = async () => {
      if (!existingOrderMode || !orderId || clientSecret || !isAuthenticated) return;
      try {
        const res = await fetchWithRefresh(`${API_BASE_URL}/protected/pay-existing-order/${orderId}`, {
          method: 'POST',
          headers: { Accept: 'application/json' },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || typeof data?.clientSecret !== 'string') {
          throw new Error(data?.message || `Failed to create payment intent (${res.status})`);
        }
        setClientSecret(data.clientSecret);
        // persist for refresh continuity
        const raw = localStorage.getItem('existingOrderPayment');
        const payload = raw ? JSON.parse(raw) : {};
        localStorage.setItem('existingOrderPayment', JSON.stringify({ ...payload, orderId, clientSecret: data.clientSecret }));
      } catch (err) {
        setSubmitError((err as Error)?.message || 'Unable to start payment for existing order');
      }
    };
    createClientSecret();
  }, [existingOrderMode, orderId, clientSecret, isAuthenticated]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('selectedCartIds');
      const ids = raw ? JSON.parse(raw) : [];
      if (Array.isArray(ids)) setSelectedCartIds(ids);
    } catch {}
  }, []);

  // Load saved shipping addresses for authenticated users
  useEffect(() => {
    (async () => {
      if (!isAuthenticated) return;
      try {
        const res = await fetchWithRefresh(`${API_BASE_URL}/protected/user/shipping-addresses`, {
          method: 'GET',
          headers: { Accept: 'application/json' }
        });
        const data = await res.json().catch(() => ({ success: false }));
        if (res.ok && data.success) {
          const list = Array.isArray(data.shippingAddresses) ? data.shippingAddresses : [];
          setSavedAddresses(list);
          // If user has saved addresses, pre-select "choose saved address" and pick the first saved address
          if (list.length) {
            setAddressMode('select');
            const first = list[0];
            setSelectedSavedAddressId(String(first._id));
            setRegion(((first as any).region as Region) || region);
            setShippingAddress({
              street: first.street || '',
              city: first.city || '',
              province: first.province || '',
              region: (first as any).region || region,
              zipcode: first.zipcode || '',
              country: first.country || 'Philippines'
            });
          }
        }
      } catch (err) {
        console.warn('Failed to fetch saved addresses:', err);
      }
    })();
  }, [isAuthenticated]);

  const selectedItems = useMemo(() => {
    return items.filter((ci) => {
      const p = typeof ci.item === 'object' ? (ci.item as Product) : undefined;
      const productId = p?._id || String(ci.item);
      return selectedCartIds.includes(productId);
    });
  }, [items, selectedCartIds]);

  const selectedSubtotal = useMemo(() => {
    return selectedItems.reduce((sum, ci) => {
      const p = ci.item as Product;
      const price = typeof p?.price === 'number' ? p.price : 0;
      return sum + price * ci.quantity;
    }, 0);
  }, [selectedItems]);

  const totalWeight = useMemo(() => {
    return selectedItems.reduce((sum, ci) => {
      const p = ci.item as Product;
      const measurement = p.measurement;
      if (!measurement || typeof measurement === 'string') return sum;
      const unit = measurement.unit.toLowerCase();
      const num = measurement.num;
      let weightInGrams = 0;
      if (unit.endsWith('ml') || unit === 'milliliter' || unit === 'milliliters') {
        weightInGrams = num * 1;
      } else if (unit.endsWith('l') || unit === 'liter' || unit === 'liters') {
        weightInGrams = num * 1000;
      } else if (unit.endsWith('cl') || unit === 'centiliter' || unit === 'centiliters') {
        weightInGrams = num * 10;
      } else if (unit === 'oz' || unit === 'fl oz') {
        weightInGrams = num * 29.5735;
      }
      return sum + weightInGrams * ci.quantity;
    }, 0);
  }, [selectedItems]);

  const shippingFee = useMemo(() => calculateShippingFee(totalWeight, region), [totalWeight, region]);
  const effectiveShippingFee = paymentMethod === 'Pick Up' ? 0 : shippingFee;
  const grandTotal = useMemo(() => selectedSubtotal + effectiveShippingFee, [selectedSubtotal, effectiveShippingFee]);

  const formatShippingString = (addr: ShippingAddress) => {
    if (!addr) return '';
    return `${addr.street}${addr.city ? ', ' + addr.city : ''}${addr.province ? ', ' + addr.province : ''}${addr.zipcode ? ' ' + addr.zipcode : ''}`;
  };

  const validateAddress = async (): Promise<boolean> => {
    // If we already have coordinates from a selected suggestion, accept it immediately
    if (shippingAddress.latitude && shippingAddress.longitude) return true;

    // Build a set of fallback queries, from most specific => least specific
    const parts = {
      street: shippingAddress.street?.trim(),
      city: shippingAddress.city?.trim(),
      province: shippingAddress.province?.trim(),
      zipcode: shippingAddress.zipcode?.trim(),
      country: shippingAddress.country?.trim() || 'Philippines'
    };

    const variants: string[] = [];
    const join = (arr: (string | undefined)[]) => arr.filter(Boolean).join(', ');

    // full (street, city, province, zipcode)
    variants.push(join([parts.street, parts.city, parts.province, parts.zipcode, parts.country]));
    // without zipcode
    variants.push(join([parts.street, parts.city, parts.province, parts.country]));
    // street + city + country
    variants.push(join([parts.street, parts.city, parts.country]));
    // street + city
    variants.push(join([parts.street, parts.city]));
    // city + province + country
    variants.push(join([parts.city, parts.province, parts.country]));
    // city + country
    variants.push(join([parts.city, parts.country]));
    // province + country
    variants.push(join([parts.province, parts.country]));

    // Ensure unique and non-empty queries
    const queries = Array.from(new Set(variants)).filter(Boolean);

    for (const q of queries) {
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1&addressdetails=1`;
        const resp = await fetch(url, { headers: { 'Accept-Language': 'en' } });
        const arr = await resp.json().catch(() => []);
        if (Array.isArray(arr) && arr.length > 0) return true;
      } catch (err) {
        // If a network error happens, continue to next variant
        console.warn('Address validation search failed for', q, err);
      }
    }

    return false;
  };

  // lightweight province->region copy to match backend behaviour
  const provinceToRegion: Record<string, Region> = {
    'Metro Manila': 'Luzon', 'NCR': 'Luzon', 'Manila': 'Luzon', 'Quezon City': 'Luzon', 'Makati': 'Luzon', 'Pasig': 'Luzon', 'Taguig': 'Luzon', 'Parañaque': 'Luzon', 'Las Piñas': 'Luzon', 'Muntinlupa': 'Luzon', 'Marikina': 'Luzon', 'Pasay': 'Luzon', 'Valenzuela': 'Luzon', 'Caloocan': 'Luzon', 'Malabon': 'Luzon', 'Navotas': 'Luzon', 'San Juan': 'Luzon',
    'Abra': 'Luzon', 'Apayao': 'Luzon', 'Baguio': 'Luzon', 'Benguet': 'Luzon', 'Ifugao': 'Luzon', 'Kalinga': 'Luzon', 'Mountain Province': 'Luzon',
    'Ilocos Norte': 'Luzon', 'Ilocos Sur': 'Luzon', 'La Union': 'Luzon', 'Pangasinan': 'Luzon',
    'Batanes': 'Luzon', 'Cagayan': 'Luzon', 'Isabela': 'Luzon', 'Nueva Vizcaya': 'Luzon', 'Quirino': 'Luzon',
    'Aurora': 'Luzon', 'Bataan': 'Luzon', 'Bulacan': 'Luzon', 'Nueva Ecija': 'Luzon', 'Pampanga': 'Luzon', 'Tarlac': 'Luzon', 'Zambales': 'Luzon',
    'Batangas': 'Luzon', 'Cavite': 'Luzon', 'Laguna': 'Luzon', 'Quezon': 'Luzon', 'Rizal': 'Luzon',
    'Albay': 'Luzon', 'Camarines Norte': 'Luzon', 'Camarines Sur': 'Luzon', 'Catanduanes': 'Luzon', 'Masbate': 'Luzon', 'Sorsogon': 'Luzon',
    'Marinduque': 'Luzon', 'Occidental Mindoro': 'Luzon', 'Oriental Mindoro': 'Luzon', 'Palawan': 'Luzon', 'Romblon': 'Luzon',
    'Aklan': 'Visayas', 'Antique': 'Visayas', 'Capiz': 'Visayas', 'Guimaras': 'Visayas', 'Iloilo': 'Visayas', 'Negros Occidental': 'Visayas',
    'Bohol': 'Visayas', 'Cebu': 'Visayas', 'Negros Oriental': 'Visayas', 'Siquijor': 'Visayas',
    'Biliran': 'Visayas', 'Eastern Samar': 'Visayas', 'Leyte': 'Visayas', 'Northern Samar': 'Visayas', 'Samar': 'Visayas', 'Southern Leyte': 'Visayas',
    'Zamboanga del Norte': 'Mindanao', 'Zamboanga del Sur': 'Mindanao', 'Zamboanga Sibugay': 'Mindanao', 'City of Isabela': 'Mindanao',
    'Bukidnon': 'Mindanao', 'Camiguin': 'Mindanao', 'Lanao del Norte': 'Mindanao', 'Misamis Occidental': 'Mindanao', 'Misamis Oriental': 'Mindanao',
    'Davao de Oro': 'Mindanao', 'Davao del Norte': 'Mindanao', 'Davao del Sur': 'Mindanao', 'Davao Occidental': 'Mindanao', 'Davao Oriental': 'Mindanao', 'Davao City': 'Mindanao',
    'North Cotabato': 'Mindanao', 'Sarangani': 'Mindanao', 'South Cotabato': 'Mindanao', 'Sultan Kudarat': 'Mindanao', 'Cotabato City': 'Mindanao',
    'Agusan del Norte': 'Mindanao', 'Agusan del Sur': 'Mindanao', 'Dinagat Islands': 'Mindanao', 'Surigao del Norte': 'Mindanao', 'Surigao del Sur': 'Mindanao', 'Butuan City': 'Mindanao',
    'Basilan': 'Mindanao', 'Lanao del Sur': 'Mindanao', 'Maguindanao': 'Mindanao', 'Sulu': 'Mindanao', 'Tawi-Tawi': 'Mindanao'
  };

  // Autocomplete: debounce + Nominatim lookup
  useEffect(() => {
    if (!autoQuery || addressMode !== 'manual') {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const q = encodeURIComponent(autoQuery);
        const url = `https://nominatim.openstreetmap.org/search?q=${q}&format=json&addressdetails=1&limit=6`;
        const res = await fetch(url, { signal: controller.signal, headers: { 'Accept-Language': 'en' } });
        const arr = await res.json().catch(() => []);
        if (Array.isArray(arr)) {
          setSuggestions(arr);
          setActiveSuggestion(-1);
          setShowSuggestions(true);
        }
      } catch (err) {
        if ((err as any)?.name !== 'AbortError') {
          console.warn('Autocomplete fetch failed', err);
        }
      }
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [autoQuery, addressMode]);

  const applySuggestion = (s: any) => {
    if (!s) return;
    // extract useful address parts
    const addr = s.address || {};
    const streetParts = [];
    if (addr.house_number) streetParts.push(addr.house_number);
    if (addr.road) streetParts.push(addr.road);
    const streetVal = streetParts.join(' ').trim();
    // collect finer-grain parts that belong to "street/area" (barangay, neighbourhood, suburb, quarter, block, building)
    const extraParts: string[] = [];
    if (addr.barangay && !streetParts.includes(addr.barangay)) extraParts.push(addr.barangay);
    if (addr.neighbourhood && !streetParts.includes(addr.neighbourhood)) extraParts.push(addr.neighbourhood);
    if (addr.suburb && !streetParts.includes(addr.suburb)) extraParts.push(addr.suburb);
    if (addr.quarter && !streetParts.includes(addr.quarter)) extraParts.push(addr.quarter);
    if (addr.block && !streetParts.includes(addr.block)) extraParts.push(addr.block);
    if (addr.building && !streetParts.includes(addr.building)) extraParts.push(addr.building);
    if (addr.house && !streetParts.includes(addr.house)) extraParts.push(addr.house);
    if (addr.village && !streetParts.includes(addr.village)) extraParts.push(addr.village);
    if (addr.city_district && !streetParts.includes(addr.city_district)) extraParts.push(addr.city_district);
    // Join parts but ensure we do NOT include city, province, postcode or country in the street field
    const extra = extraParts.filter(Boolean).join(', ');
    // prefer more granular place components if available but avoid using display_name
    const fallbackStreet = addr.neighbourhood || addr.suburb || addr.building || addr.house || addr.village || addr.city_district || '';

    const city = addr.city || addr.town || addr.village || addr.hamlet || addr.county || '';
    const province = addr.state || addr.region || '';
    const zipcode = addr.postcode || '';
    const country = addr.country || 'Philippines';

    // Build a street field only from house_number/road + fine-grain parts (no city/state/postcode/country)
    const finalStreet = [streetVal, extra].filter(Boolean).join(', ') || (fallbackStreet || '');

    setShippingAddress({
      street: finalStreet,
      city,
      province,
      region: provinceToRegion[province] || (province.includes('Visayas') ? 'Visayas' : province.includes('Mindanao') ? 'Mindanao' : 'Luzon'),
      zipcode,
      country,
      latitude: s?.lat ? Number(s.lat) : undefined,
      longitude: s?.lon ? Number(s.lon) : undefined,
    });
    setRegion((provinceToRegion[province] || (province.includes('Visayas') ? 'Visayas' : province.includes('Mindanao') ? 'Mindanao' : 'Luzon')) as Region);
    setShowSuggestions(false);
    setSuggestions([]);
    setAutoQuery('');
  };

  const validate = (): boolean => {
    const errs: { address?: string; items?: string; region?: string } = {};
    if (!selectedItems.length) errs.items = 'Please select items in your cart before checkout.';
    // Only validate address when not choosing Pick Up
    if (paymentMethod !== 'Pick Up') {
      if (addressMode === 'select') {
        if (!selectedSavedAddressId) errs.address = 'Please choose a saved address or enter a new one.';
      } else {
        if (!shippingAddress.street.trim() || !shippingAddress.city.trim() || !shippingAddress.province.trim() || !shippingAddress.zipcode.trim()) errs.address = 'All shipping address fields are required.';
      }
      if (!region) errs.region = 'Region is required.';
    }
    setFormErrors(Object.keys(errs).length ? errs : null);
    return Object.keys(errs).length === 0;
  };

  const buildRequest = (): CheckoutRequest => ({
    selectedItems: selectedCartIds,
    region,
    shippingAddress,
    paymentMethod,
  });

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
    setShowIdUploadModal(true);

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

    // Helper: XHR upload with real progress
    const uploadWithProgress = (base64: string, token: string): Promise<Response> => {
      return new Promise((resolve, reject) => {
        try {
          const xhr = new XMLHttpRequest();
          const url = `${API_BASE_URL}/protected/upload-id-card`;
          xhr.open('POST', url, true);
          xhr.setRequestHeader('Content-Type', 'application/json');
          if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);

          xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) {
              const overall = 30 + (e.loaded / e.total) * 69;
              setUploadProgress(Math.min(99, Math.round(overall)));
            } else {
              setUploadProgress((prev) => (prev < 95 ? prev + 1 : prev));
            }
          };

          xhr.onerror = () => reject(new Error('Network error'));
          xhr.onabort = () => reject(new Error('Upload aborted'));

          xhr.onreadystatechange = async () => {
            if (xhr.readyState !== 4) return;
            if (xhr.status >= 200 && xhr.status < 300) {
              setUploadProgress(100);
              resolve(new Response(xhr.responseText, { status: xhr.status, statusText: xhr.statusText }));
            } else if (xhr.status === 401 || xhr.status === 403) {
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
      const reader = new FileReader();

      reader.onprogress = (e) => {
        if (e.lengthComputable) {
          const readPct = Math.round((e.loaded / e.total) * 30);
          setUploadProgress(readPct);
        }
      };

      reader.onload = async () => {
        const base64String = reader.result as string;
        setUploadProgress((p) => (p < 30 ? 30 : p));

        const token = localStorage.getItem('accessToken') || '';
        let resp = await uploadWithProgress(base64String, token);

        if (resp.status === 401 || resp.status === 403) {
          const newToken = await refreshAccessToken();
          if (newToken) {
            resp = await uploadWithProgress(base64String, newToken);
          }
        }

        if (resp.ok) {
          setUploadProgress(100);
          setUploadSuccess(true);
          // Clear the ID upload error from checkout if it was showing
          if (submitError?.toLowerCase().includes('id')) {
            setSubmitError(null);
          }
          setTimeout(() => {
            setShowIdUploadModal(false);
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
          setShowIdUploadModal(false);
        }
      };

      reader.onerror = () => {
        setUploadIdError('Failed to read file. Please try again.');
        setIsUploadingId(false);
        setUploadProgress(0);
        setShowIdUploadModal(false);
      };

      reader.readAsDataURL(file);
    } catch (error) {
      setUploadIdError('Failed to upload ID. Please try again.');
      setIsUploadingId(false);
      setUploadProgress(0);
      setShowIdUploadModal(false);
    }
  };

  const triggerFileInput = () => {
    const fileInput = document.getElementById('checkout-id-upload') as HTMLInputElement;
    fileInput?.click();
  };

  const submitCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);
    if (!isAuthenticated) {
      setSubmitError('Please sign in to proceed with checkout.');
      return;
    }

    // Validate address based on mode
    if (addressMode === 'manual') {
      setAddressValidating(true);
      const isAddressValid = await validateAddress();
      setAddressValidating(false);
      if (!isAddressValid) {
        setFormErrors({ address: 'Invalid shipping address. Please check and try again.' });
        return;
      }
    } else {
      // select mode — ensure user chose an address
      if (!selectedSavedAddressId) {
        setFormErrors({ address: 'Please choose a saved address or switch to enter a new one.' });
        return;
      }
    }

    if (!validate()) return;

    const reqBody = buildRequest();
    const payload: CheckoutBackendPayload & { saveAddress?: boolean; addressLabel?: string } = {
      selectedItems: selectedItems.map((ci) => ({ cartId: ci._id! })),
      region: reqBody.region,
      shippingAddress: reqBody.shippingAddress,
      paymentMethod: reqBody.paymentMethod,
      saveAddress: addressMode === 'manual' ? saveThisAddress : false,
      addressLabel: addressLabel || undefined,
    };

    setIsSubmitting(true);
    try {
      let res;
      if (paymentMethod === 'Pick Up') {
        const pickupPayload = { selectedItems: selectedItems.map((ci) => ({ cartId: ci._id! })), paymentMethod: 'Pick Up' };
        res = await fetchWithRefresh(`${API_BASE_URL}/protected/checkout-pickup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(pickupPayload),
        });
      } else {
        const resLocal = await fetchWithRefresh(`${API_BASE_URL}/protected/checkout`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        });
        res = resLocal;
      }
      const data: CheckoutResponse = await res.json().catch(() => ({ success: false }));
      if (!res.ok || !data.success) {
        throw new Error(data?.message || `Checkout failed (${res.status})`);
      }
      setOrderId(data.orderId || null);
      if (paymentMethod === 'Card') {
        if (!data.clientSecret) throw new Error('Missing client secret for card payment.');
        setClientSecret(data.clientSecret);
        setSubmitSuccess('Order created. Please complete payment below.');
        // locally reflect saved address immediately (backend also tries to persist)
        if (saveThisAddress) {
          setSavedAddresses((prev) => ([...prev, { ...shippingAddress, label: addressLabel || `${shippingAddress.city} ${shippingAddress.province}` }]));
          setSaveThisAddress(false);
          setAddressLabel('');
        }
      } else if (paymentMethod === 'Cash on Delivery') {
        setSubmitSuccess('Order placed successfully. You selected Cash on Delivery.');
        if (saveThisAddress) {
          setSavedAddresses((prev) => ([...prev, { ...shippingAddress, label: addressLabel || `${shippingAddress.city} ${shippingAddress.province}` }]));
          setSaveThisAddress(false);
          setAddressLabel('');
        }
        try {
          const paidAmount = existingOrderMode ? (existingTotalAmount ?? 0) : grandTotal;
          const payload = { orderId: data.orderId || orderId, amount: paidAmount, message: 'Order placed (COD)' };
          localStorage.setItem('recentPayment', JSON.stringify(payload));
        } catch {}
        // Redirect to thank-you page so the user sees their order/receipt
        navigate('/thank-you');
      } else if (paymentMethod === 'Pick Up') {
        // pickup returns created order ({ success: true, order }) — use either orderId or order._id
        const returnedOrderId = data.orderId || (data as any).order?._id || orderId;
        setOrderId(returnedOrderId || null);
        setSubmitSuccess('Order placed successfully. You selected Pick Up.');
        try {
          const paidAmount = existingOrderMode ? (existingTotalAmount ?? 0) : grandTotal;
          const payload = { orderId: returnedOrderId, amount: paidAmount, message: 'Order placed (Pick Up)' };
          localStorage.setItem('recentPayment', JSON.stringify(payload));
        } catch {}
        navigate('/thank-you');
      }
    } catch (err) {
      setSubmitError((err as Error)?.message || 'Failed to process checkout');
    } finally {
      setIsSubmitting(false);
    }
  };

  const onPaymentSuccess = () => {
    // Called after Stripe confirms a successful payment
    setSubmitSuccess('Payment successful. Thank you for your purchase!');
    setSubmitError(null);
    try {
      const paidAmount = existingOrderMode ? (existingTotalAmount ?? 0) : grandTotal;
      const payload = { orderId, amount: paidAmount, message: 'Payment successful' };
      localStorage.setItem('recentPayment', JSON.stringify(payload));
    } catch {}
  // Redirect user to Thank You page to view order and receipt
  navigate('/thank-you');
  };

  const onPaymentError = (message: string) => {
    setSubmitError(message);
    setSubmitSuccess(null);
  };

  return (
    <div className="checkout-page">
      <GlobalHeader />
      <main className="checkout-content">
        <div className="checkout-container">
          <div className="checkout-panel">
            <header className="checkout-header">
              <div className="checkout-title-section">
                <h1 className="checkout-title">
                  <IoBagCheckOutline size={28} aria-hidden="true" /> Checkout
                </h1>
                <p className="checkout-subtitle">Review your items and complete your order</p>
              </div>
            </header>
          </div>

          {!isAuthenticated && (
            <div className="checkout-banner checkout-error" role="alert">
              Please sign in to proceed.
            </div>
          )}

          {isLoading ? (
            <div className="checkout-loading">Loading your cart…</div>
          ) : clientSecret && orderId && existingOrderItems ? (
            <div className="checkout-grid">
              {/* Existing order payment mode */}
              <section className="checkout-left" aria-labelledby="order-items-title">
                <h2 id="order-items-title" className="section-title">Order Items</h2>
                <div className="checkout-items">
                  {existingOrderItems.map((it, idx) => {
                    const lineTotal = (it.price || 0) * (it.quantity || 0);
                    return (
                      <div className="checkout-item" key={`existing-${idx}`}>
                        <div className="checkout-item-media">
                          {it.image ? (
                            <img src={it.image} alt={it.name || 'Product'} className="checkout-item-image" />
                          ) : (
                            <div className="checkout-item-image placeholder" aria-hidden="true" />
                          )}
                        </div>
                        <div className="checkout-item-info">
                          <h3 className="checkout-item-name">{it.name || 'Product'}</h3>
                          <div className="checkout-item-pricing">
                            <span className="price">₱{(it.price || 0).toFixed(2)}</span>
                            <span className="qty">× {it.quantity}</span>
                            <span className="line-total">₱{lineTotal.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Only show PaymentElement; no checkout form in existing-order mode */}
                {clientSecret && (
                  <div className="card-payment-section" aria-live="polite">
                    <Elements stripe={stripePromise} options={{ clientSecret }}>
                      <CardPaymentForm clientSecret={clientSecret} onSuccess={onPaymentSuccess} onError={onPaymentError} />
                    </Elements>
                  </div>
                )}
              </section>

              <aside className="checkout-summary" aria-labelledby="summary-title">
                <h2 id="summary-title" className="summary-title">Order Summary</h2>
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span className="summary-amount">₱{((existingTotalAmount ?? 0) - (existingShippingFee ?? 0)).toFixed(2)}</span>
                </div>
                <div className="summary-row">
                  <span>Shipping</span>
                  <span className="summary-amount">₱{(existingShippingFee ?? 0).toFixed(2)}</span>
                </div>
                <div className="summary-row total">
                  <span>Total</span>
                  <span className="summary-amount">₱{(existingTotalAmount ?? 0).toFixed(2)}</span>
                </div>
                {orderId && (
                  <p className="summary-note" aria-live="polite">Order ID: {orderId}</p>
                )}
                <p className="summary-note">You are paying for an existing order via Stripe.</p>
              </aside>
            </div>
          ) : selectedItems.length === 0 ? (
            <div className="checkout-empty" role="status">
              <h2>No items selected</h2>
              <p>Select items from your cart to checkout.</p>
              <a href="/cart" className="checkout-back-link">Go back to Cart</a>
            </div>
          ) : (
            <div className="checkout-grid">
              {/* Left: Items & form */}
              <section className="checkout-left" aria-labelledby="order-items-title">
                <h2 id="order-items-title" className="section-title">Selected Items</h2>
                <div className="checkout-items">
                  {selectedItems.map((ci) => {
                    const p = ci.item as Product;
                    const lineTotal = (p?.price || 0) * ci.quantity;
                    return (
                      <div className="checkout-item" key={getCartItemId(ci)}>
                        <div className="checkout-item-media">
                          {p?.image ? (
                            <img src={p.image} alt={p?.name || 'Product'} className="checkout-item-image" />
                          ) : (
                            <div className="checkout-item-image placeholder" aria-hidden="true" />
                          )}
                        </div>
                        <div className="checkout-item-info">
                          <h3 className="checkout-item-name">{p?.name || 'Product'}</h3>
                          <div className="checkout-item-meta">
                            {p?.measurement && <span className="checkout-chip">{formatMeasurement(p.measurement as any)}</span>}
                            {p?.origin && <span className="checkout-chip">{p.origin === 'imported' ? 'Imported' : 'Local'}</span>}
                            {(p as any)?.meta?.category && <span className="checkout-chip">{(p as any).meta.category}</span>}
                          </div>
                          <div className="checkout-item-pricing">
                            <span className="price">₱{(p?.price || 0).toFixed(2)}</span>
                            <span aria-label={`Quantity for ${p?.name || 'Product'}`} className="qty">× {ci.quantity}</span>
                            <span className="line-total">₱{lineTotal.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form className="checkout-form" onSubmit={submitCheckout} aria-describedby="checkout-help">
                  <div id="checkout-help" className="visually-hidden">All fields are required unless marked optional.</div>
                  {paymentMethod !== 'Pick Up' && (
                  <fieldset className="form-section">
                    <legend className="section-legend">Shipping Details</legend>
                    <div className="form-group">
                      <label className="visually-hidden">Address Mode</label>
                      <div className="segmented-control" role="radiogroup" aria-label="Address Mode" style={{ marginBottom: 8 }}>
                        <button
                          type="button"
                          role="radio"
                          aria-checked={addressMode === 'manual'}
                          className={`segmented-btn ${addressMode === 'manual' ? 'active' : ''}`}
                          onClick={() => { setAddressMode('manual'); setSelectedSavedAddressId(null); }}
                        >
                          Enter address
                        </button>
                        <button
                          type="button"
                          role="radio"
                          aria-checked={addressMode === 'select'}
                          className={`segmented-btn ${addressMode === 'select' ? 'active' : ''}`}
                          onClick={() => { if (savedAddresses.length) setAddressMode('select'); }}
                          disabled={!savedAddresses.length}
                        >
                          Choose saved address
                        </button>
                      </div>

                      {addressMode === 'select' ? (
                        <div className="saved-addresses-list">
                          {savedAddresses.length ? (
                            savedAddresses.map((a) => (
                              <label key={a._id} className={`saved-address-row ${selectedSavedAddressId === String(a._id) ? 'selected' : ''}`} role="option" aria-selected={selectedSavedAddressId === String(a._id)}>
                                <input
                                  type="radio"
                                  name="savedAddr"
                                  value={String(a._id)}
                                  checked={selectedSavedAddressId === String(a._id)}
                                  aria-checked={selectedSavedAddressId === String(a._id)}
                                  onChange={() => {
                                    setAddressMode('select');
                                    setSelectedSavedAddressId(String(a._id));
                                    setRegion(((a as any).region as Region) || region);
                                    setShippingAddress({
                                      street: a.street || '',
                                      city: a.city || '',
                                      province: a.province || '',
                                      region: (a as any).region || region,
                                      zipcode: a.zipcode || '',
                                      country: a.country || 'Philippines'
                                    });
                                  }}
                                />
                                    <div className="saved-address-label">
                                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                        <span className="saved-address-badge">{a.label || `${a.city} ${a.province}`}</span>
                                        <strong style={{ fontSize: '0.95rem', color: 'var(--text-dark)' }}>{/* readable short title */}
                                          {`${a.city}${a.province ? ', ' + a.province : ''}`}
                                        </strong>
                                      </div>
                                      <div className="saved-address-line">{`${a.street}, ${a.city}, ${a.province} ${a.zipcode}`}</div>
                                    </div>
                                  </label>
                            ))
                          ) : (
                            <div className="muted">No saved addresses</div>
                          )}
                        </div>
                      ) : (
                          <div style={{ position: 'relative' }}>
                          <label htmlFor="street">Street Address</label>
                          <input
                            id="street"
                            type="text"
                            className="input"
                            placeholder="Start typing address — try 'Malate, Manila'"
                            value={autoQuery || shippingAddress.street}
                            onChange={(e) => {
                              setAutoQuery(e.target.value);
                              setShippingAddress({ ...shippingAddress, street: e.target.value });
                            }}
                            onKeyDown={(e) => {
                              if (!showSuggestions) return;
                              if (e.key === 'ArrowDown') { e.preventDefault(); setActiveSuggestion((i) => Math.min(i + 1, suggestions.length - 1)); }
                              else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveSuggestion((i) => Math.max(i - 1, 0)); }
                              else if (e.key === 'Enter') {
                                e.preventDefault();
                                if (activeSuggestion >= 0) applySuggestion(suggestions[activeSuggestion]);
                                else if (suggestions.length > 0) applySuggestion(suggestions[0]);
                              } else if (e.key === 'Escape') { setShowSuggestions(false); setSuggestions([]); }
                            }}
                          />

                          {showSuggestions && suggestions.length > 0 && (
                            <div className="autocomplete-list" role="listbox" aria-label="Address suggestions">
                              {suggestions.map((s, idx) => (
                                <div
                                  key={s?.place_id || idx}
                                  className={`autocomplete-item ${idx === activeSuggestion ? 'active' : ''}`}
                                  onMouseDown={(ev) => { ev.preventDefault(); applySuggestion(s); }}
                                  onMouseEnter={() => setActiveSuggestion(idx)}
                                  role="option"
                                  aria-selected={idx === activeSuggestion}
                                >
                                  <div className="autocomplete-primary">{s.display_name}</div>
                                  <div className="autocomplete-meta">{s.type}</div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    {/* hide these fields when selecting a saved address to keep the UI concise */}
                    {addressMode === 'manual' && (
                      <>
                        <div className="form-group">
                          <label htmlFor="city">City</label>
                          <input
                            id="city"
                            type="text"
                            className="input"
                            placeholder="Manila"
                            value={shippingAddress.city}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="province">Province</label>
                          <input
                            id="province"
                            type="text"
                            className="input"
                            placeholder="Metro Manila"
                            value={shippingAddress.province}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, province: e.target.value })}
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="region">Region</label>
                          <select
                            id="region"
                            className="input"
                            value={region}
                            onChange={(e) => {
                              setRegion(e.target.value as Region);
                              setShippingAddress({ ...shippingAddress, region: e.target.value as Region });
                            }}
                          >
                            <option value="Luzon">Luzon</option>
                            <option value="Visayas">Visayas</option>
                            <option value="Mindanao">Mindanao</option>
                          </select>
                          {formErrors?.region && <div className="form-error" role="alert">{formErrors.region}</div>}
                        </div>
                        <div className="form-group">
                          <label htmlFor="zipcode">ZIP Code</label>
                          <input
                            id="zipcode"
                            type="text"
                            className="input"
                            placeholder="1000"
                            value={shippingAddress.zipcode}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, zipcode: e.target.value })}
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="country">Country</label>
                          <input
                            id="country"
                            type="text"
                            className="input"
                            value={shippingAddress.country}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                            disabled={true}
                          />
                        </div>
                      </>
                    )}
                    {addressMode === 'manual' && (
                        <div className="form-group inline" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                          <div aria-label="Save address" className={`switch-control ${saveThisAddress ? 'on' : ''}`} role="switch" aria-checked={saveThisAddress} tabIndex={0} onClick={() => setSaveThisAddress((v) => !v)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSaveThisAddress((v) => !v); }}>
                            <div className="knob" />
                          </div>
                          <div className="switch-label">Save this address for future</div>
                        </div>
                        {saveThisAddress && (
                          <input
                            type="text"
                            className="input"
                            placeholder="Label (e.g. Home, Office)"
                            value={addressLabel}
                            onChange={(e) => setAddressLabel(e.target.value)}
                            style={{ marginTop: 8 }}
                          />
                        )}
                      </div>
                    )}
                    {formErrors?.address && <div className="form-error" role="alert">{formErrors.address}</div>}
                  </fieldset>
                  )}

                  <fieldset className="form-section" aria-labelledby="payment-method-legend">
                    <legend id="payment-method-legend" className="section-legend">Payment Method</legend>
                    <div className="radio-group" role="radiogroup" aria-label="Payment Method">
                      <label className="radio-option">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="Card"
                          checked={paymentMethod === 'Card'}
                          onChange={() => setPaymentMethod('Card')}
                          aria-checked={paymentMethod === 'Card'}
                        />
                        <span>Card</span>
                      </label>
                      <label className="radio-option">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="Cash on Delivery"
                          checked={paymentMethod === 'Cash on Delivery'}
                          onChange={() => setPaymentMethod('Cash on Delivery')}
                          aria-checked={paymentMethod === 'Cash on Delivery'}
                        />
                        <span>Cash on Delivery</span>
                      </label>
                      <label className="radio-option">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="Pick Up"
                          checked={paymentMethod === 'Pick Up'}
                          onChange={() => setPaymentMethod('Pick Up')}
                          aria-checked={paymentMethod === 'Pick Up'}
                        />
                        <span>Pick Up (In-store)</span>
                      </label>
                    </div>
                  </fieldset>

                  {formErrors?.items && (
                    <div className="checkout-banner checkout-error" role="alert">{formErrors.items}</div>
                  )}
                  {submitError && (
                    <div className="checkout-banner checkout-error checkout-error-with-action" role="alert">
                      <div className="error-content">
                        <span className="error-message">{submitError}</span>
                        {submitError.toLowerCase().includes('id') && (
                          <button
                            type="button"
                            className="upload-id-inline-button"
                            onClick={triggerFileInput}
                            disabled={isUploadingId}
                          >
                            <FiUpload size={16} />
                            <span>{isUploadingId ? 'Uploading...' : 'Re-Upload ID'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                  {uploadIdError && (
                    <div className="checkout-banner checkout-error" role="alert">{uploadIdError}</div>
                  )}
                  {submitSuccess && (
                    <div className="checkout-banner checkout-success" role="status" aria-live="polite">{submitSuccess}</div>
                  )}

                  <button
                    type="submit"
                    className="checkout-submit-button"
                    disabled={isSubmitting || addressValidating}
                    aria-busy={isSubmitting || addressValidating}
                    aria-disabled={isSubmitting || addressValidating}
                  >
                    {addressValidating ? 'Validating Address…' : isSubmitting ? 'Submitting…' : paymentMethod === 'Card' ? 'Continue to Payment' : paymentMethod === 'Pick Up' ? 'Confirm Pick Up' : 'Place Order'}
                  </button>
                </form>

                {clientSecret && paymentMethod === 'Card' && (
                  <div className="card-payment-section" aria-live="polite">
                    <Elements stripe={stripePromise} options={{ clientSecret }}>
                      <CardPaymentForm clientSecret={clientSecret} onSuccess={onPaymentSuccess} onError={onPaymentError} />
                    </Elements>
                  </div>
                )}
              </section>

              {/* Right: Summary */}
              <aside className="checkout-summary" aria-labelledby="summary-title">
                <h2 id="summary-title" className="summary-title">Order Summary</h2>
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span className="summary-amount">₱{selectedSubtotal.toFixed(2)}</span>
                </div>
                <div className="summary-row">
                  {paymentMethod === 'Pick Up' ? (
                    <>
                      <span>Pick Up</span>
                      <span className="summary-amount">₱0.00</span>
                    </>
                  ) : (
                    <>
                      <span>Shipping ({region})</span>
                      <span className="summary-amount">₱{effectiveShippingFee.toFixed(2)}</span>
                    </>
                  )}
                </div>
                {paymentMethod !== 'Pick Up' && shippingAddress?.street && (
                  <div className="summary-row">
                    <span>Ship to</span>
                    <span style={{ textAlign: 'right', maxWidth: 220, display: 'inline-block', color: 'var(--text-mid)', fontSize: '.95rem' }}>{formatShippingString(shippingAddress)}</span>
                  </div>
                )}
                <div className="summary-row total">
                  <span>Total</span>
                  <span className="summary-amount">₱{grandTotal.toFixed(2)}</span>
                </div>
                {orderId && (
                  <p className="summary-note" aria-live="polite">Order ID: {orderId}</p>
                )}
                <p className="summary-note">Secure payments processed with Stripe. Shipping based on region.</p>
              </aside>
            </div>
          )}
        </div>
      </main>
      
      {/* Hidden file input for ID upload */}
      <input
        id="checkout-id-upload"
        type="file"
        accept="image/*"
        onChange={handleIdUpload}
        style={{ display: 'none' }}
      />

      {/* Upload Progress Modal */}
      <AnimatePresence>
        {showIdUploadModal && (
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
                <p className="upload-success-text">Your ID has been uploaded successfully! You can now proceed with checkout.</p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <GlobalFooter />
    </div>
  );
};

export default CheckoutPage;