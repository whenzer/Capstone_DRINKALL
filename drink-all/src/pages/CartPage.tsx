import React, { useState } from 'react';
import { IoCartOutline } from 'react-icons/io5';
import { MdDeleteForever } from 'react-icons/md';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import { useCart } from '../utils/cartContext';
import '../styles/cart.css';

const CartPage: React.FC = () => {
  const { items, isLoading, error, addToCart, removeFromCart, subtotal } = useCart();
  const [workingIds, setWorkingIds] = useState<Record<string, boolean>>({});

  const isAuthenticated = !!localStorage.getItem('accessToken');

  const onIncrement = async (productId: string) => {
    setWorkingIds((m) => ({ ...m, [productId]: true }));
    try {
      await addToCart(productId, 1);
    } catch {}
    finally {
      setWorkingIds((m) => ({ ...m, [productId]: false }));
    }
  };

  const onDecrement = async (productId: string, currentQty: number) => {
    setWorkingIds((m) => ({ ...m, [productId]: true }));
    try {
      if (currentQty <= 1) {
        // Quantity will reach 0; remove item
        await removeFromCart(productId);
      } else {
        // Backend lacks decrement; perform remove then add back desired quantity
        await removeFromCart(productId);
        try {
          await addToCart(productId, currentQty - 1);
        } catch (err) {
          // Attempt to restore original quantity to avoid data loss
          try { await addToCart(productId, currentQty); } catch {}
          throw err;
        }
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

  return (
    <div className="cart-page">
      <GlobalHeader />
      <main className="cart-content">
        <div className="cart-container">
          <header className="cart-header">
            <h1 className="cart-title"><IoCartOutline size={28} aria-hidden="true" /> Your Cart</h1>
            <p className="cart-subtitle">Review items and manage quantities in real-time</p>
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
                  const working = !!workingIds[productId];
                  return (
                    <div className="cart-item" key={productId}>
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
                              onClick={() => onIncrement(productId)}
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
                  <span>Subtotal</span>
                  <span className="summary-amount">₱{subtotal.toFixed(2)}</span>
                </div>
                <p className="summary-note">Shipping and taxes calculated at checkout.</p>
                <a href="/checkout" className="checkout-button" aria-label="Proceed to checkout">Proceed to Checkout</a>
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