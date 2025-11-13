import React, { useEffect, useMemo, useState } from 'react';
import { IoCartOutline } from 'react-icons/io5';
import { MdDeleteForever } from 'react-icons/md';
import { FiX } from 'react-icons/fi';
import toast, { Toaster, ToastBar } from 'react-hot-toast';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import { useCart } from '../utils/cartContext';
import '../styles/cart.css';

const CartPage: React.FC = () => {
  const { items, isLoading, error, updateCartItem, removeFromCart, subtotal } = useCart();
  const [workingIds, setWorkingIds] = useState<Record<string, boolean>>({});
  const [selectedCartIds, setSelectedCartIds] = useState<string[]>([]);
  const [guestItems, setGuestItems] = useState<Array<{ _id: string; name: string; price: number; image?: string; quantity: number }>>([]);
  const [mergeInfo, setMergeInfo] = useState<{ count?: number; total?: number } | null>(null);
  // no external navigate used here

  const isAuthenticated = !!localStorage.getItem('accessToken');

  // Load guest cart when not authenticated
  useEffect(() => {
    if (isAuthenticated) return;
    try {
      const raw = localStorage.getItem('guest_cart');
      const list = raw ? JSON.parse(raw) : [];
      if (Array.isArray(list)) setGuestItems(list);
    } catch {}
  }, [isAuthenticated]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('guest_cart_merged');
      if (raw) {
        setMergeInfo(JSON.parse(raw));
        // keep the localStorage key until user dismisses or auto-timeout clears it
      }
    } catch {}
  }, []);

  // Auto-dismiss and cleanup when mergeInfo is shown
  useEffect(() => {
    if (!mergeInfo) return;
    const t = setTimeout(() => {
      try { localStorage.removeItem('guest_cart_merged'); } catch {}
      setMergeInfo(null);
    }, 6000);
    return () => clearTimeout(t);
  }, [mergeInfo]);

  const dismissMerge = () => {
    try { localStorage.removeItem('guest_cart_merged'); } catch {}
    setMergeInfo(null);
  };

  const onIncrement = async (productId: string, currentQty: number) => {
    setWorkingIds((m) => ({ ...m, [productId]: true }));
    try {
      await updateCartItem(productId, currentQty + 1);
    } catch {}
    finally {
      setWorkingIds((m) => ({ ...m, [productId]: false }));
    }
  };

  const onDecrement = async (productId: string, currentQty: number) => {
    setWorkingIds((m) => ({ ...m, [productId]: true }));
    try {
      if (currentQty <= 1) {
        await removeFromCart(productId);
      } else {
        await updateCartItem(productId, currentQty - 1);
      }
    } catch {}
    finally {
      setWorkingIds((m) => ({ ...m, [productId]: false }));
    }
  };

  // Remove the onRemove function since toast notifications are now in cartContext

  const onGuestIncrement = (productId: string) => {
    try {
      const raw = localStorage.getItem('guest_cart');
      const list = raw ? JSON.parse(raw) : [];
      const updated = list.map((it: any) => it._id === productId ? { ...it, quantity: (it.quantity || 0) + 1 } : it);
      localStorage.setItem('guest_cart', JSON.stringify(updated));
      setGuestItems(updated);
      try { window.dispatchEvent(new CustomEvent('guest_cart_updated')); } catch {}
    } catch {}
  };

  const onGuestDecrement = (productId: string) => {
    try {
      const raw = localStorage.getItem('guest_cart');
      const list = raw ? JSON.parse(raw) : [];
      const itemToRemove = list.find((it: any) => it._id === productId);
      let updated = list.map((it: any) => it._id === productId ? { ...it, quantity: Math.max(1, (it.quantity || 0) - 1) } : it);
      const wasRemoved = itemToRemove && itemToRemove.quantity <= 1;
      updated = updated.filter((it: any) => it.quantity > 0);
      localStorage.setItem('guest_cart', JSON.stringify(updated));
      setGuestItems(updated);
      
      // Show toast notification if item was removed
      if (wasRemoved && itemToRemove) {
        toast.error(`${itemToRemove.name || 'Item'} removed from cart`, {
          icon: <FiX />,
          style: {
            background: '#EF4444',
            color: 'white',
          },
        });
      }
      
      try { window.dispatchEvent(new CustomEvent('guest_cart_updated')); } catch {}
    } catch {}
  };

  // getCartItemId removed: viewItems is used instead

  const viewItems = isAuthenticated ? items.map((ci, idx) => {
    // ci.item may be a populated Product object, a product id string, or null.
    const itemIsObject = ci.item !== null && typeof ci.item === 'object';
  const itemId = itemIsObject ? (ci.item as any)?._id : (typeof ci.item === 'string' ? String(ci.item) : '');
    const name = itemIsObject ? (ci.item as any)?.name ?? 'Unavailable' : (String(ci.item ?? 'Unavailable'));
    const price = itemIsObject ? Number((ci.item as any)?.price ?? 0) : 0;
    const image = itemIsObject ? (ci.item as any)?.image : undefined;
    const qty = typeof ci.quantity === 'number' ? ci.quantity : 1;
    // uiId uses the cart subdocument id when present, otherwise the productRef or a generated id
    const uiId = ci._id || itemId || `cart-${idx}`;
    const cartId = ci._id || null;
    return { _id: uiId, itemId, name, price, image, quantity: qty, cartId };
  }) : guestItems;

  const isAllSelected = useMemo(() => {
    if (viewItems.length === 0) return false;
    return viewItems.every((ci) => selectedCartIds.includes(ci._id));
  }, [viewItems, selectedCartIds]);

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedCartIds([]);
    } else {
      const allIds = viewItems.map((ci) => ci._id);
      setSelectedCartIds(allIds);
    }
  };

  const toggleSelect = (cartId: string) => {
    setSelectedCartIds((prev) =>
      prev.includes(cartId) ? prev.filter((id) => id !== cartId) : [...prev, cartId]
    );
  };

  const selectedSubtotal = useMemo(() => {
    return viewItems.reduce((sum, ci) => {
      const price = typeof ci?.price === 'number' ? ci.price : 0;
      return selectedCartIds.includes(ci._id) ? sum + price * (ci.quantity || 0) : sum;
    }, 0);
  }, [viewItems, selectedCartIds]);

  // Persist selection for checkout page
  useEffect(() => {
    try {
      localStorage.setItem('selectedCartIds', JSON.stringify(selectedCartIds));
    } catch {}
  }, [selectedCartIds]);

  const onProceedToCheckout = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (selectedCartIds.length === 0) {
      e.preventDefault();
      return;
    }
    try {
      // Ensure checkout shows only selected items by clearing any stale existing-order state
      localStorage.removeItem('existingOrderPayment');
    } catch {}
    // allow navigation
  };

  return (
    <div className="cart-page">
      <Toaster position="top-right">
        {(t) => (
          <ToastBar toast={t}>
            {({ icon, message }) => (
              <div 
                onClick={() => toast.dismiss(t.id)}
                style={{ 
                  cursor: 'pointer', 
                  display: 'flex', 
                  alignItems: 'center',
                  width: '100%'
                }}
              >
                {icon}
                {message}
              </div>
            )}
          </ToastBar>
        )}
      </Toaster>
      <GlobalHeader />
      <main className="cart-content">
        <div className="cart-container">
          <div className="cart-panel">
            <header className="cart-header">
              <div className="cart-title-section">
                <h1 className="cart-title"><IoCartOutline size={28} aria-hidden="true" /> Your Cart</h1>
                <p className="cart-subtitle">Review items and manage quantities in real-time</p>
              </div>
              <div className="cart-actions">
                {viewItems.length > 0 && (
                  <div className="cart-select-controls">
                    <button
                      className="select-all-button"
                      onClick={toggleSelectAll}
                      aria-label={isAllSelected ? 'Deselect all items' : 'Select all items'}
                    >
                      {isAllSelected ? 'Deselect All' : 'Select All'}
                    </button>
                    <span className="selected-count" aria-live="polite">
                      {selectedCartIds.length} selected
                    </span>
                  </div>
                )}
              </div>
            </header>
          </div>

          {!isAuthenticated && guestItems.length === 0 && (
            <div className="cart-banner cart-error" role="alert">
              Please sign in to view and manage your cart.
            </div>
          )}

          {mergeInfo && (
            <div className="merge-success cart-banner" role="status">
              <div>Guest cart merged: {mergeInfo.count ?? 0} items restored (approx. ₱{(mergeInfo.total ?? 0).toFixed(2)})</div>
              <button className="close" onClick={dismissMerge} aria-label="Dismiss merge banner">×</button>
            </div>
          )}

          {error && (
            <div className="cart-banner cart-error" role="alert">{error}</div>
          )}

          {isLoading ? (
            <div className="cart-loading">Loading your cart…</div>
          ) : viewItems.length === 0 ? (
            <div className="cart-empty">
              <IoCartOutline size={48} />
              <h2>Your cart is empty</h2>
              <p>Add items from the shop to see them here.</p>
              <a href="/shop" className="cart-back-link">Browse Products</a>
            </div>
          ) : (
            <div className="cart-grid">
              <section className="cart-items">
                {viewItems.map((ci) => {
                  const uiId = (ci as any)._id; // id used for UI selection
                  const itemId = (ci as any).itemId || uiId; // product/item id used for update endpoints
                  const cartId = (ci as any).cartId || null; // cart subdocument id if available (use for deletion)
                  const selected = selectedCartIds.includes(uiId);
                  return (
                    <div className={`cart-item ${selected ? 'selected' : ''}`} key={uiId}>
                      <div className="cart-item-content">
                        <div className="cart-item-select">
                          <input
                            type="checkbox"
                            className="cart-select-radio"
                            checked={selected}
                            onChange={() => toggleSelect(uiId)}
                            aria-label={`Select ${ci.name || 'Product'} for checkout`}
                          />
                        </div>
                        <div className="cart-item-main">
                          <div className="cart-item-media">
                            {ci.image ? (
                              <img src={ci.image} alt={ci.name || 'Product'} className="cart-item-image" />
                            ) : (
                              <div className="cart-item-image placeholder" aria-hidden="true" />
                            )}
                          </div>
                          <div className="cart-item-details">
                            <div className="cart-item-header">
                              <div className="cart-item-title-section">
                                <h3 className="cart-item-name">{ci.name || 'Product'}{ci.name === 'Unavailable' && <span className="muted" style={{ marginLeft: 8, fontSize: 12 }}>(Unavailable)</span>}</h3>
                                <div className="cart-item-meta">
                                  {/* Add any meta information like size, color, etc. here */}
                                </div>
                              </div>
                              <div className="cart-item-price-section">
                                <div className="cart-item-price">₱{(ci.price || 0).toFixed(2)}</div>
                              </div>
                            </div>
                            <div className="cart-item-actions">
                              <div className="cart-item-quantity-section">
                                <span className="cart-qty-label">Qty:</span>
                                <div className="cart-qty" aria-label={`Quantity for ${ci.name || 'Product'}`}>
                                  <button
                                    className="qty-button"
                                    disabled={isAuthenticated ? !!workingIds[itemId] : false}
                                    onClick={() => isAuthenticated ? onDecrement(itemId, ci.quantity) : onGuestDecrement(uiId)}
                                    aria-label={`Decrease ${ci.name || 'product'} quantity`}
                                  >
                                    −
                                  </button>
                                  <span className="qty-value" aria-live="polite">{ci.quantity}</span>
                                  <button
                                    className="qty-button"
                                    disabled={isAuthenticated ? !!workingIds[itemId] : false}
                                    onClick={() => isAuthenticated ? onIncrement(itemId, ci.quantity) : onGuestIncrement(uiId)}
                                    aria-label={`Increase ${ci.name || 'product'} quantity`}
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                              <div className="cart-item-remove-section">
                                <button
                                  className="cart-delete-button"
                                  disabled={isAuthenticated ? !!workingIds[cartId || itemId] : false}
                                  onClick={() => {
                                        if (!isAuthenticated) {
                                          // guest remove
                                          try {
                                            const raw = localStorage.getItem('guest_cart');
                                            const list = raw ? JSON.parse(raw) : [];
                                            const itemToRemove = list.find((it: any) => it._id === uiId);
                                            const itemName = itemToRemove ? itemToRemove.name : 'Item';
                                            const filtered = Array.isArray(list) ? list.filter((it: any) => it._id !== uiId) : [];
                                            localStorage.setItem('guest_cart', JSON.stringify(filtered));
                                            setGuestItems(filtered);
                                            setSelectedCartIds((prev) => prev.filter((id) => id !== uiId));
                                            try { window.dispatchEvent(new CustomEvent('guest_cart_updated')); } catch {}
                                            toast.error(`${itemName} removed from cart`, {
                                              icon: <FiX />,
                                              style: {
                                                background: '#EF4444',
                                                color: 'white',
                                              },
                                            });
                                          } catch {}
                                          return;
                                        }
                                        setWorkingIds((m) => ({ ...m, [uiId]: true }));
                                        removeFromCart(cartId || itemId, cartId ? { byCartId: true } : undefined).finally(() => {
                                          setWorkingIds((m) => ({ ...m, [uiId]: false }));
                                        });
                                      }}
                                  aria-label={`Remove ${ci.name || 'product'} from cart`}
                                  title="Remove from cart"
                                >
                                  <MdDeleteForever />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </section>

              <aside className="cart-summary">
                <h2 className="summary-title">Order Summary</h2>
                <div className="summary-row">
                  <span>Selected Subtotal</span>
                  <span className="summary-amount">₱{selectedSubtotal.toFixed(2)}</span>
                </div>
                {selectedCartIds.length !== viewItems.length && (
                  <div className="summary-row">
                    <span>Total (all items)</span>
                    <span className="summary-amount">₱{subtotal.toFixed(2)}</span>
                  </div>
                )}
                <p className="summary-note">Shipping and taxes calculated at checkout.</p>
                <a
                  href={'/checkout'}
                  onClick={onProceedToCheckout}
                  className={`checkout-button ${selectedCartIds.length === 0 ? 'disabled' : ''}`}
                  aria-label="Proceed to checkout"
                  aria-disabled={selectedCartIds.length === 0}
                >
                  Proceed to Checkout
                </a>
              </aside>
            </div>
          )}
        </div>
      </main>
      <GlobalFooter />
    </div>
  );
};

export default CartPage;