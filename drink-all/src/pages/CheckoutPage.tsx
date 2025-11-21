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
type PaymentMethod = 'Card' | 'Cash on Delivery';

interface CheckoutRequest {
  selectedItems: string[];
  region: Region;
  shippingAddress: string;
  paymentMethod: PaymentMethod;
}

interface CheckoutBackendPayload {
  selectedItems: { cartId: string }[];
  region: Region;
  shippingAddress: string;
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

const SHIPPING_RATES: Record<Region, number> = {
  Luzon: 100,
  Visayas: 200,
  Mindanao: 250,
};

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
  const [shippingAddress, setShippingAddress] = useState<string>('');
  const [formErrors, setFormErrors] = useState<{ address?: string; items?: string; region?: string } | null>(null);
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

  const shippingFee = SHIPPING_RATES[region];
  const grandTotal = selectedSubtotal + shippingFee;

  const validate = (): boolean => {
    const errs: { address?: string; items?: string; region?: string } = {};
    if (!selectedItems.length) errs.items = 'Please select items in your cart before checkout.';
    if (!shippingAddress.trim()) errs.address = 'Shipping address is required.';
    if (!region) errs.region = 'Region is required.';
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
    if (!validate()) return;

    const reqBody = buildRequest();
    const payload: CheckoutBackendPayload = {
      selectedItems: selectedItems.map((ci) => ({ cartId: ci._id! })),
      region: reqBody.region,
      shippingAddress: reqBody.shippingAddress,
      paymentMethod: reqBody.paymentMethod,
    };

    setIsSubmitting(true);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/protected/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const data: CheckoutResponse = await res.json().catch(() => ({ success: false }));
      if (!res.ok || !data.success) {
        throw new Error(data?.message || `Checkout failed (${res.status})`);
      }
      setOrderId(data.orderId || null);
      if (paymentMethod === 'Card') {
        if (!data.clientSecret) throw new Error('Missing client secret for card payment.');
        setClientSecret(data.clientSecret);
        setSubmitSuccess('Order created. Please complete payment below.');
      } else {
        setSubmitSuccess('Order placed successfully. You selected Cash on Delivery.');
        try {
          const paidAmount = existingOrderMode ? (existingTotalAmount ?? 0) : grandTotal;
          const payload = { orderId: data.orderId || orderId, amount: paidAmount, message: 'Order placed (COD)' };
          localStorage.setItem('recentPayment', JSON.stringify(payload));
        } catch {}
  // Redirect to thank-you page so the user sees their order/receipt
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
                  <fieldset className="form-section">
                    <legend className="section-legend">Shipping Details</legend>
                    <div className="form-group">
                      <label htmlFor="region">Region</label>
                      <select
                        id="region"
                        className="input"
                        value={region}
                        onChange={(e) => setRegion(e.target.value as Region)}
                      >
                        <option value="Luzon">Luzon</option>
                        <option value="Visayas">Visayas</option>
                        <option value="Mindanao">Mindanao</option>
                      </select>
                      {formErrors?.region && <div className="form-error" role="alert">{formErrors.region}</div>}
                    </div>
                    <div className="form-group">
                      <label htmlFor="shippingAddress">Shipping Address</label>
                      <textarea
                        id="shippingAddress"
                        className="input textarea"
                        placeholder="Street, City, Province, ZIP"
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        rows={3}
                      />
                      {formErrors?.address && <div className="form-error" role="alert">{formErrors.address}</div>}
                    </div>
                  </fieldset>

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
                            <span>{isUploadingId ? 'Uploading...' : 'Upload ID'}</span>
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
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                    aria-disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Submitting…' : paymentMethod === 'Card' ? 'Continue to Payment' : 'Place Order'}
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
                  <span>Shipping ({region})</span>
                  <span className="summary-amount">₱{shippingFee.toFixed(2)}</span>
                </div>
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