import React, { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { IoCartOutline } from 'react-icons/io5';
import { FiX } from 'react-icons/fi';
import toast, { Toaster, ToastBar } from 'react-hot-toast';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import CartItem from '../components/CartItem';
import { useCart } from '../utils/cartContext';
import '../styles/cart.css';

interface ViewItem {
  _id: string;
  itemId: string;
  name: string;
  price: number;
  image?: string;
  quantity: number;
  cartId: string | null;
}

type SelectionAction =
  | { type: 'select'; id: string }
  | { type: 'deselect'; id: string }
  | { type: 'selectAll'; ids: string[] }
  | { type: 'deselectAll' }
  | { type: 'autoSelectNew'; newIds: string[] }
  | { type: 'remove'; id: string };

const selectionReducer = (state: string[], action: SelectionAction): string[] => {
  switch (action.type) {
    case 'select':
      return state.includes(action.id) ? state : [...state, action.id];
    case 'deselect':
      return state.filter((id) => id !== action.id);
    case 'selectAll':
      return [...new Set([...state, ...action.ids])];
    case 'deselectAll':
      return [];
    case 'autoSelectNew':
      return [...new Set([...state, ...action.newIds])];
    case 'remove':
      return state.filter((id) => id !== action.id);
    default:
      return state;
  }
};

const CartPage: React.FC = () => {
  const { items, isLoading, error, updateCartItem, removeFromCart, subtotal } = useCart();
  const [workingIds, setWorkingIds] = useState<Record<string, boolean>>({});
  const [selectedItemIds, dispatchSelection] = useReducer(selectionReducer, []);
  const [guestItems, setGuestItems] = useState<Array<{ _id: string; name: string; price: number; image?: string; quantity: number }>>([]);
  const [mergeInfo, setMergeInfo] = useState<{ count?: number; total?: number } | null>(null);
  const [bulkRemoving, setBulkRemoving] = useState(false);
  // no external navigate used here

  const isAuthenticated = !!localStorage.getItem('accessToken');

  // Load selected item ids from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem('selectedCartItemIds');
      if (raw) {
        const ids = JSON.parse(raw);
        if (Array.isArray(ids)) dispatchSelection({ type: 'selectAll', ids });
      }
    } catch {}
  }, []);

  // Persist selected item ids
  useEffect(() => {
    try {
      localStorage.setItem('selectedCartItemIds', JSON.stringify(selectedItemIds));
    } catch {}
  }, [selectedItemIds]);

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

  const viewItems: ViewItem[] = isAuthenticated ? items.map((ci, idx) => {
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
  }) : guestItems.map((gi) => ({ ...gi, itemId: gi._id, cartId: null }));

  // Auto-select new items
  const prevViewItemsRef = useRef(viewItems);
  useEffect(() => {
    const prevItems = prevViewItemsRef.current;
    const isInitialLoad = prevItems.length === 0 && viewItems.length > 0;
    if (!isInitialLoad) {
      const prevIds = new Set(prevItems.map((ci) => ci.itemId));
      const newIds = viewItems.filter((ci) => !prevIds.has(ci.itemId)).map((ci) => ci.itemId);
      if (newIds.length > 0) {
        dispatchSelection({ type: 'autoSelectNew', newIds });
      }
    }
    prevViewItemsRef.current = viewItems;
  }, [viewItems]);

  const isAllSelected = useMemo(() => {
    if (viewItems.length === 0) return false;
    return viewItems.every((ci) => selectedItemIds.includes(ci.itemId));
  }, [viewItems, selectedItemIds]);

  const toggleSelectAll = () => {
    if (isAllSelected) {
      dispatchSelection({ type: 'deselectAll' });
    } else {
      const allIds = viewItems.map((ci) => ci.itemId);
      dispatchSelection({ type: 'selectAll', ids: allIds });
    }
  };

  const toggleSelect = (itemId: string) => {
    if (selectedItemIds.includes(itemId)) {
      dispatchSelection({ type: 'deselect', id: itemId });
    } else {
      dispatchSelection({ type: 'select', id: itemId });
    }
  };

  const selectedSubtotal = useMemo(() => {
    return viewItems.reduce((sum, ci) => {
      const price = typeof ci?.price === 'number' ? ci.price : 0;
      return selectedItemIds.includes(ci.itemId) ? sum + price * (ci.quantity || 0) : sum;
    }, 0);
  }, [viewItems, selectedItemIds]);

  // Persist selection for checkout page
  useEffect(() => {
    try {
      localStorage.setItem('selectedCartIds', JSON.stringify(selectedItemIds));
    } catch {}
  }, [selectedItemIds]);

  const onProceedToCheckout = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (selectedItemIds.length === 0) {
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
                    {/* {selectedItemIds.length > 0 && (
                      <button
                        className="remove-selected-button"
                        onClick={async () => {
                          setBulkRemoving(true);
                          try {
                            for (const id of selectedItemIds) {
                              const item = viewItems.find((ci) => ci.itemId === id);
                              if (!item) continue;
                              if (isAuthenticated) {
                                await removeFromCart(item.cartId || item.itemId, item.cartId ? { byCartId: true } : undefined);
                              } else {
                                try {
                                  const raw = localStorage.getItem('guest_cart');
                                  const list = raw ? JSON.parse(raw) : [];
                                  const filtered = list.filter((it: any) => it._id !== id);
                                  localStorage.setItem('guest_cart', JSON.stringify(filtered));
                                  setGuestItems(filtered);
                                  try { window.dispatchEvent(new CustomEvent('guest_cart_updated')); } catch {}
                                  toast.error(`${item.name || 'Item'} removed from cart`, {
                                    icon: <FiX />,
                                    style: { background: '#EF4444', color: 'white' },
                                  });
                                } catch {}
                              }
                            }
                            dispatchSelection({ type: 'deselectAll' });
                          } finally {
                            setBulkRemoving(false);
                          }
                        }}
                        disabled={bulkRemoving}
                        aria-label="Remove selected items"
                      >
                        {bulkRemoving ? 'Removing...' : 'Remove Selected'}
                      </button>
                    )} */}
                    <span className="selected-count" aria-live="polite">
                      {selectedItemIds.length} selected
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
                  const uiId = (ci as any)._id;
                  const itemId = (ci as any).itemId || uiId;
                  const cartId = (ci as any).cartId || null;
                  const selected = selectedItemIds.includes(itemId);
                  const working = !!workingIds[itemId];
                  return (
                    <CartItem
                      key={uiId}
                      item={{ _id: uiId, itemId, name: ci.name, price: ci.price, image: ci.image, quantity: ci.quantity, cartId }}
                      selected={selected}
                      working={working}
                      isAuthenticated={isAuthenticated}
                      onToggleSelect={toggleSelect}
                      onIncrement={onIncrement}
                      onDecrement={onDecrement}
                      onGuestIncrement={onGuestIncrement}
                      onGuestDecrement={onGuestDecrement}
                      setWorkingIds={setWorkingIds}
                      removeFromCart={removeFromCart}
                      setGuestItems={setGuestItems}
                      dispatchSelection={dispatchSelection}
                    />
                  );
                })}
              </section>

              <aside className="cart-summary">
                <h2 className="summary-title">Order Summary</h2>
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span className="summary-amount">₱{selectedSubtotal.toFixed(2)}</span>
                </div>
                
                <p className="summary-note">Shipping and taxes calculated at checkout.</p>
                <a
                  href={'/checkout'}
                  onClick={onProceedToCheckout}
                  className={`checkout-button ${selectedItemIds.length === 0 ? 'disabled' : ''}`}
                  aria-label="Proceed to checkout"
                  aria-disabled={selectedItemIds.length === 0}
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