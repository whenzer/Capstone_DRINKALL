import React from 'react';
import { MdDeleteForever } from 'react-icons/md';
import { FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

interface CartItemProps {
  item: {
    _id: string;
    itemId: string;
    name: string;
    price: number;
    image?: string;
    quantity: number;
    cartId: string | null;
  };
  selected: boolean;
  working: boolean;
  isAuthenticated: boolean;
  onToggleSelect: (itemId: string) => void;
  onIncrement: (itemId: string, qty: number) => void;
  onDecrement: (itemId: string, qty: number) => void;
  onGuestIncrement: (productId: string) => void;
  onGuestDecrement: (productId: string) => void;
  setWorkingIds: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  removeFromCart: (id: string, opts?: { byCartId?: boolean }) => Promise<void>;
  setGuestItems: React.Dispatch<React.SetStateAction<Array<{ _id: string; name: string; price: number; image?: string; quantity: number }>>>;
  dispatchSelection: React.Dispatch<{ type: 'remove'; id: string }>;
}

const CartItem: React.FC<CartItemProps> = ({
  item,
  selected,
  working,
  isAuthenticated,
  onToggleSelect,
  onIncrement,
  onDecrement,
  onGuestIncrement,
  onGuestDecrement,
  setWorkingIds,
  removeFromCart,
  setGuestItems,
  dispatchSelection,
}) => {
  const { _id: uiId, itemId, name, price, image, quantity, cartId } = item;

  return (
    <div className={`cart-item ${selected ? 'selected' : ''}`} key={uiId}>
      <div className="cart-item-content">
        <div className="cart-item-select">
          <input
            type="checkbox"
            className="cart-select-radio"
            checked={selected}
            onChange={() => onToggleSelect(itemId)}
            aria-label={`Select ${name || 'Product'} for checkout`}
          />
        </div>
        <div className="cart-item-main">
          <div className="cart-item-media">
            {image ? (
              <img src={image} alt={name || 'Product'} className="cart-item-image" />
            ) : (
              <div className="cart-item-image placeholder" aria-hidden="true" />
            )}
          </div>
          <div className="cart-item-details">
            <div className="cart-item-header">
              <div className="cart-item-title-section">
                <h3 className="cart-item-name">
                  {name || 'Product'}
                  {name === 'Unavailable' && <span className="muted" style={{ marginLeft: 8, fontSize: 12 }}>(Unavailable)</span>}
                </h3>
                <div className="cart-item-meta">
                  {/* Add any meta information like size, color, etc. here */}
                </div>
              </div>
              <div className="cart-item-price-section">
                <div className="cart-item-price">₱{price.toFixed(2)}</div>
              </div>
            </div>
            <div className="cart-item-actions">
              <div className="cart-item-quantity-section">
                <span className="cart-qty-label">Qty:</span>
                <div className="cart-qty" aria-label={`Quantity for ${name || 'Product'}`}>
                  <button
                    className="qty-button"
                    disabled={isAuthenticated ? working : false}
                    onClick={() => (isAuthenticated ? onDecrement(itemId, quantity) : onGuestDecrement(uiId))}
                    aria-label={`Decrease ${name || 'product'} quantity`}
                  >
                    −
                  </button>
                  <span className="qty-value" aria-live="polite">{quantity}</span>
                  <button
                    className="qty-button"
                    disabled={isAuthenticated ? working : false}
                    onClick={() => (isAuthenticated ? onIncrement(itemId, quantity) : onGuestIncrement(uiId))}
                    aria-label={`Increase ${name || 'product'} quantity`}
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="cart-item-remove-section">
                <button
                  className="cart-delete-button"
                  disabled={isAuthenticated ? working : false}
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
                        dispatchSelection({ type: 'remove', id: itemId });
                        try { window.dispatchEvent(new CustomEvent('guest_cart_updated')); } catch {}
                        toast.error(`${itemName} removed from cart`, {
                          icon: <FiX />,
                          style: { background: '#EF4444', color: 'white' },
                        });
                      } catch {}
                      return;
                    }
                    setWorkingIds((m) => ({ ...m, [uiId]: true }));
                    removeFromCart(cartId || itemId, cartId ? { byCartId: true } : undefined).finally(() => {
                      setWorkingIds((m) => ({ ...m, [uiId]: false }));
                    });
                  }}
                  aria-label={`Remove ${name || 'product'} from cart`}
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
};

export default CartItem;