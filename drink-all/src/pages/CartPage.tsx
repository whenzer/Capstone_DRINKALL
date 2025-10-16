import React, { useEffect, useMemo, useState } from 'react';
import { IoCartOutline } from 'react-icons/io5';
import { MdDeleteForever } from 'react-icons/md';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import { useCart } from '../utils/cartContext';
import '../styles/cart.css';

const CartPage: React.FC = () => {
  const { items, isLoading, error, updateCartItem, removeFromCart, subtotal } = useCart();
  const [workingIds, setWorkingIds] = useState<Record<string, boolean>>({});
  const [selectedCartIds, setSelectedCartIds] = useState<string[]>([]);

  const isAuthenticated = !!localStorage.getItem('accessToken');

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

  const onRemove = async (productId: string) => {
    setWorkingIds((m) => ({ ...m, [productId]: true }));
    try {
      await removeFromCart(productId);
    } catch {}
    finally {
      setWorkingIds((m) => ({ ...m, [productId]: false }));
    }
  };

  const getCartItemId = (ci: { _id?: string; item: any }) => {
    const p = typeof ci.item === 'object' ? ci.item : undefined;
    const productId = p?._id || String(ci.item);
    return ci._id || productId;
  };

  const isAllSelected = useMemo(() => {
    if (items.length === 0) return false;
    return items.every((ci) => selectedCartIds.includes(getCartItemId(ci)));
  }, [items, selectedCartIds]);

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedCartIds([]);
    } else {
      const allIds = items.map((ci) => getCartItemId(ci));
      setSelectedCartIds(allIds);
    }
  };

  const toggleSelect = (cartId: string) => {
    setSelectedCartIds((prev) =>
      prev.includes(cartId) ? prev.filter((id) => id !== cartId) : [...prev, cartId]
    );
  };

  const selectedSubtotal = useMemo(() => {
    return items.reduce((sum, ci) => {
      const p = typeof ci.item === 'object' ? ci.item : undefined;
      const price = typeof p?.price === 'number' ? p.price : 0;
      const id = getCartItemId(ci);
      return selectedCartIds.includes(id) ? sum + price * ci.quantity : sum;
    }, 0);
  }, [items, selectedCartIds]);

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
      <GlobalHeader />
      <main className="cart-content">
        <div className="cart-container">
          <header className="cart-header">
            <h1 className="cart-title"><IoCartOutline size={28} aria-hidden="true" /> Your Cart</h1>
            <p className="cart-subtitle">Review items and manage quantities in real-time</p>
            {items.length > 0 && (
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
          </header>

          {!isAuthenticated && (
            <div className="cart-banner cart-error" role="alert">
              Please sign in to view and manage your cart.
            </div>
          )}

          {error && (
            <div className="cart-banner cart-error" role="alert">{error}</div>
          )}

          {isLoading ? (
            <div className="cart-loading">Loading your cart…</div>
          ) : items.length === 0 ? (
            <div className="cart-empty">
              <IoCartOutline size={48} />
              <h2>Your cart is empty</h2>
              <p>Add items from the shop to see them here.</p>
              <a href="/shop" className="cart-back-link">Browse Products</a>
            </div>
          ) : (
            <div className="cart-grid">
              <section className="cart-items">
                {items.map((ci) => {
                  const p = typeof ci.item === 'object' ? ci.item : undefined;
                  const productId = p?._id || (ci.item as string);
                  const cartItemId = ci._id || productId;
                  const working = !!workingIds[productId];
                  const selected = selectedCartIds.includes(cartItemId);
                  return (
                    <div className={`cart-item ${selected ? 'selected' : ''}`} key={productId}>
                      <div className="cart-item-select">
                        <input
                          type="checkbox"
                          className="cart-select-radio"
                          checked={selected}
                          onChange={() => toggleSelect(cartItemId)}
                          aria-label={`Select ${p?.name || 'Product'} for checkout`}
                        />
                      </div>
                      <div className="cart-item-media">
                        {p?.image ? (
                          <img src={p.image} alt={p?.name || 'Product'} className="cart-item-image" />
                        ) : (
                          <div className="cart-item-image placeholder" aria-hidden="true" />
                        )}
                      </div>
                      <div className="cart-item-info">
                        <h3 className="cart-item-name">{p?.name || 'Product'}</h3>
                        <div className="cart-item-meta">
                          {p?.measurement && <span className="cart-chip">{p.measurement}</span>}
                          {p?.origin && <span className="cart-chip">{p.origin === 'imported' ? 'Imported' : 'Local'}</span>}
                          {p?.category && <span className="cart-chip">{p.category}</span>}
                        </div>
                        <div className="cart-item-actions">
                          <div className="cart-item-price">₱{(p?.price || 0).toFixed(2)}</div>
                          <div className="cart-qty" aria-label={`Quantity for ${p?.name || 'Product'}`}>
                            <button
                              className="qty-button"
                              disabled={working}
                              onClick={() => onDecrement(productId, ci.quantity)}
                              aria-label={`Decrease ${p?.name || 'product'} quantity`}
                            >
                              −
                            </button>
                            <span className="qty-value" aria-live="polite">{ci.quantity}</span>
                            <button
                              className="qty-button"
                              disabled={working}
                              onClick={() => onIncrement(productId, ci.quantity)}
                              aria-label={`Increase ${p?.name || 'product'} quantity`}
                            >
                              +
                            </button>
                          </div>
                          <button
                            className="cart-delete-button"
                            disabled={working}
                            onClick={() => onRemove(productId)}
                            aria-label={`Remove ${p?.name || 'product'} from cart`}
                            title="Remove from cart"
                          >
                            <MdDeleteForever size={20} color="#FF0000" />
                          </button>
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
                {selectedCartIds.length !== items.length && (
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