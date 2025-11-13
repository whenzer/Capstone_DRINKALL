import React, { useEffect, useState } from 'react';
import { FiX, FiPackage, FiUser, FiTruck, FiClock, FiChevronDown, FiChevronUp, FiCopy, FiCheck, FiInfo, FiPlay } from 'react-icons/fi';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';
import ShipModal from './ShipModal';
import ConfirmModal from './ConfirmModal';
import { formatDatePH } from '../utils/formatDatePH';
import '../styles/admin-order-modal.css';

interface Props { orderId: string; onClose: () => void; onUpdated?: () => void }

const AdminOrderModal: React.FC<Props> = ({ orderId, onClose, onUpdated }) => {
  const [order, setOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [shipOpen, setShipOpen] = useState(false);
  const [processConfirm, setProcessConfirm] = useState(false);
  const [cancelConfirm, setCancelConfirm] = useState(false);
  
  // Info modal state for clickable fields
  const [infoModal, setInfoModal] = useState<{ title: string; content: string } | null>(null);
  
  // Collapsible sections state
  const [expandedSections, setExpandedSections] = useState({
    customer: true,
    shipping: true,
    items: true,
  });

  // Copy feedback state
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => { load(); }, [orderId]);

  const load = async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/order/${orderId}`, { method: 'GET' });
      if (!res.ok) throw new Error(`Failed to load order (${res.status})`);
      const data = await res.json();
      setOrder(data.order || null);
    } catch (err) { setError((err as Error).message || 'Failed to load order'); }
    finally { setLoading(false); }
  };

  const formatPrice = (v: any) => { 
    const n = Number(v) || 0; 
    try { 
      return n.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 }); 
    } catch { 
      return `₱${n.toFixed(2)}`; 
    } 
  };

  const handleProcess = async () => {
    if (!order) return;
    const pm = String(order.paymentMethod || '').toLowerCase();
    if ((pm.includes('card') && order.status !== 'Paid')) { 
      alert('Card payment but not yet paid'); 
      return; 
    }
    setProcessConfirm(true);
  };

  const confirmProcess = async () => {
    setProcessConfirm(false);
    setProcessing(true);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/order/${orderId}/process`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || `Process failed (${res.status})`);
      await load();
      if (onUpdated) onUpdated();
    } catch (err) { 
      console.error('Failed to process order:', err);
    }
    finally { setProcessing(false); }
  };

  const confirmCancel = async () => {
    if (!order) return;
    setCancelConfirm(false);
    setProcessing(true);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/api/admin/order/${orderId}/cancel`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || `Cancel failed (${res.status})`);
      await load();
      if (onUpdated) onUpdated();
    } catch (err) {
      console.error('Failed to cancel order:', err);
    } finally {
      setProcessing(false);
    }
  };

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const copyToClipboard = async (text: string, fieldName: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const getStatusColor = (status: string) => {
    const s = String(status || '').toLowerCase();
    if (s.includes('pending')) return '#f59e0b';
    if (s.includes('paid')) return '#10b981';
    if (s.includes('processing')) return '#3b82f6';
    if (s.includes('shipped')) return '#8b5cf6';
    if (s.includes('delivered')) return '#059669';
    if (s.includes('cancelled')) return '#ef4444';
    return '#6b7280';
  };

  return (
    <div className="aom-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="aom-container" role="dialog" aria-modal="true">
        {/* Sticky Header */}
        <div className="aom-header">
          <div className="aom-header-content">
            <div className="aom-header-left">
              <div className="aom-header-icon">
                <FiPackage size={24} />
              </div>
              <div className="aom-header-text">
                <h2 className="aom-title">Order Details</h2>
                <div className="aom-order-id-container">
                  <span className="aom-order-id" title={order?._id}>
                    {order?._id || orderId}
                  </span>
                  <button 
                    className="aom-copy-btn"
                    onClick={() => copyToClipboard(order?._id || orderId, 'orderId')}
                    title="Copy Order ID"
                  >
                    {copiedField === 'orderId' ? <FiCheck size={14} /> : <FiCopy size={14} />}
                  </button>
                </div>
              </div>
            </div>
            <button className="aom-close-btn" onClick={onClose} aria-label="Close modal">
              <FiX size={28} />
            </button>
          </div>

          {/* Status Bar */}
          {order && (
            <div className="aom-status-bar">
              <div className="aom-status-group">
                <div 
                  className="aom-status-badge" 
                  style={{ backgroundColor: `${getStatusColor(order.status)}15`, color: getStatusColor(order.status) }}
                >
                  <div className="aom-status-dot" style={{ backgroundColor: getStatusColor(order.status) }}></div>
                  {order.status}
                </div>
                <div className="aom-payment-badge">
                  {order.paymentMethod}
                </div>
              </div>
              <div className="aom-total-price" title={formatPrice(order.totalAmount)}>
                {formatPrice(order.totalAmount)}
              </div>
            </div>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="aom-content">
          {loading && (
            <div className="aom-loading">
              <div className="aom-spinner"></div>
              <p>Loading order details...</p>
            </div>
          )}
          
          {error && (
            <div className="aom-error">
              <p>{error}</p>
            </div>
          )}

          {order && !loading && (
            <>
              {/* Timeline */}
              <div className="aom-timeline">
                <div className="aom-timeline-item">
                  <FiClock size={16} />
                  <span>Created: {formatDatePH(order.createdAt)}</span>
                </div>
                {order.updatedAt && (
                  <div className="aom-timeline-item">
                    <FiClock size={16} />
                    <span>Updated: {formatDatePH(order.updatedAt)}</span>
                  </div>
                )}
                {order.deliveryDate && (
                  <div className="aom-timeline-item">
                    <FiClock size={16} />
                    <span>Delivery: {formatDatePH(order.deliveryDate)}</span>
                  </div>
                )}
              </div>

              {/* Customer Section */}
              <div className="aom-section">
                <div className="aom-section-header" onClick={() => toggleSection('customer')}>
                  <div className="aom-section-title">
                    <FiUser size={20} />
                    <h3>Customer Information</h3>
                  </div>
                  <button className="aom-expand-btn">
                    {expandedSections.customer ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}
                  </button>
                </div>

                {expandedSections.customer && (
                  <div className="aom-section-content">
                    <div className="aom-info-grid">
                      <div className="aom-info-item">
                        <label className="aom-info-label">Full Name</label>
                        <div className="aom-info-value-container">
                          <div 
                            className="aom-info-value aom-clickable" 
                            title={`${order.user?.firstname || ''} ${order.user?.lastname || ''}`}
                            onClick={() => setInfoModal({ 
                              title: 'Customer Name', 
                              content: `${order.user?.firstname || ''} ${order.user?.lastname || ''}` 
                            })}
                          >
                            {order.user?.firstname || ''} {order.user?.lastname || ''}
                          </div>
                          <button 
                            className="aom-copy-btn-inline"
                            onClick={() => copyToClipboard(`${order.user?.firstname || ''} ${order.user?.lastname || ''}`, 'customerName')}
                          >
                            {copiedField === 'customerName' ? <FiCheck size={14} /> : <FiCopy size={14} />}
                          </button>
                        </div>
                      </div>

                      <div className="aom-info-item">
                        <label className="aom-info-label">Email</label>
                        <div className="aom-info-value-container">
                          <div 
                            className="aom-info-value aom-clickable" 
                            title={order.user?.email}
                            onClick={() => setInfoModal({ 
                              title: 'Customer Email', 
                              content: order.user?.email || 'Not provided' 
                            })}
                          >
                            {order.user?.email || '—'}
                          </div>
                          <button 
                            className="aom-copy-btn-inline"
                            onClick={() => copyToClipboard(order.user?.email || '', 'customerEmail')}
                          >
                            {copiedField === 'customerEmail' ? <FiCheck size={14} /> : <FiCopy size={14} />}
                          </button>
                        </div>
                      </div>

                      <div className="aom-info-item">
                        <label className="aom-info-label">Contact Number</label>
                        <div className="aom-info-value-container">
                          <div 
                            className="aom-info-value aom-clickable" 
                            title={order.user?.contact}
                            onClick={() => setInfoModal({ 
                              title: 'Contact Number', 
                              content: order.user?.contact || 'Not provided' 
                            })}
                          >
                            {order.user?.contact || '—'}
                          </div>
                          <button 
                            className="aom-copy-btn-inline"
                            onClick={() => copyToClipboard(order.user?.contact || '', 'customerContact')}
                          >
                            {copiedField === 'customerContact' ? <FiCheck size={14} /> : <FiCopy size={14} />}
                          </button>
                        </div>
                      </div>

                      <div className="aom-info-item">
                        <label className="aom-info-label">Age</label>
                        <div className="aom-info-value-container">
                          <div 
                            className="aom-info-value aom-clickable" 
                            title={String(order.user?.age || '—')}
                            onClick={() => setInfoModal({ 
                              title: 'Customer Age', 
                              content: order.user?.age ? String(order.user.age) : 'Not provided' 
                            })}
                          >
                            {order.user?.age || '—'}
                          </div>
                        </div>
                      </div>

                      <div className="aom-info-item aom-info-item-full">
                        <label className="aom-info-label">Customer Address</label>
                        <div className="aom-info-value-container">
                          <div 
                            className="aom-info-value aom-info-value-multiline aom-clickable" 
                            title={order.user?.address}
                            onClick={() => setInfoModal({ 
                              title: 'Customer Address', 
                              content: order.user?.address || 'Not provided' 
                            })}
                          >
                            {order.user?.address || '—'}
                          </div>
                          <button 
                            className="aom-copy-btn-inline"
                            onClick={() => copyToClipboard(order.user?.address || '', 'customerAddress')}
                          >
                            {copiedField === 'customerAddress' ? <FiCheck size={14} /> : <FiCopy size={14} />}
                          </button>
                        </div>
                      </div>

                      {order.user?.idcard && (
                        <div className="aom-info-item aom-info-item-full">
                          <label className="aom-info-label">ID Card</label>
                          <div 
                            className="aom-id-card-container aom-clickable"
                            onClick={() => setInfoModal({ 
                              title: 'Customer ID Card', 
                              content: order.user?.idcard || '' 
                            })}
                            title="Click to view full size"
                          >
                            <img
                              src={order.user.idcard}
                              alt="Customer ID Card"
                              className="aom-id-card-image"
                            />
                            <div className="aom-id-card-overlay">
                              <FiInfo size={24} />
                              <span>Click to enlarge</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Shipping Section */}
              <div className="aom-section">
                <div className="aom-section-header" onClick={() => toggleSection('shipping')}>
                  <div className="aom-section-title">
                    <FiTruck size={20} />
                    <h3>Shipping Information</h3>
                  </div>
                  <button className="aom-expand-btn">
                    {expandedSections.shipping ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}
                  </button>
                </div>

                {expandedSections.shipping && (
                  <div className="aom-section-content">
                    <div className="aom-info-grid">
                      <div className="aom-info-item aom-info-item-full">
                        <label className="aom-info-label">Shipping Address</label>
                        <div className="aom-info-value-container">
                          <div 
                            className="aom-info-value aom-info-value-multiline aom-clickable" 
                            title={order.shippingAddress}
                            onClick={() => setInfoModal({ 
                              title: 'Shipping Address', 
                              content: order.shippingAddress || 'Not provided' 
                            })}
                          >
                            {order.shippingAddress || '—'}
                          </div>
                          <button 
                            className="aom-copy-btn-inline"
                            onClick={() => copyToClipboard(order.shippingAddress || '', 'shippingAddress')}
                          >
                            {copiedField === 'shippingAddress' ? <FiCheck size={14} /> : <FiCopy size={14} />}
                          </button>
                        </div>
                      </div>

                      <div className="aom-info-item">
                        <label className="aom-info-label">Shipping Fee</label>
                        <div className="aom-info-value-container">
                          <div 
                            className="aom-info-value aom-clickable" 
                            title={formatPrice(order.shippingFee)}
                            onClick={() => setInfoModal({ 
                              title: 'Shipping Fee', 
                              content: formatPrice(order.shippingFee) 
                            })}
                          >
                            {formatPrice(order.shippingFee)}
                          </div>
                          <button 
                            className="aom-copy-btn-inline"
                            onClick={() => copyToClipboard(formatPrice(order.shippingFee), 'shippingFee')}
                          >
                            {copiedField === 'shippingFee' ? <FiCheck size={14} /> : <FiCopy size={14} />}
                          </button>
                        </div>
                      </div>

                      <div className="aom-info-item">
                        <label className="aom-info-label">Tracking Number</label>
                        <div className="aom-info-value-container">
                          <div 
                            className="aom-info-value aom-clickable" 
                            title={order.shippingTrackingNumber}
                            onClick={() => setInfoModal({ 
                              title: 'Tracking Number', 
                              content: order.shippingTrackingNumber || 'Not provided' 
                            })}
                          >
                            {order.shippingTrackingNumber || '—'}
                          </div>
                          <button 
                            className="aom-copy-btn-inline"
                            onClick={() => copyToClipboard(order.shippingTrackingNumber || '', 'tracking')}
                          >
                            {copiedField === 'tracking' ? <FiCheck size={14} /> : <FiCopy size={14} />}
                          </button>
                        </div>
                      </div>

                      <div className="aom-info-item">
                        <label className="aom-info-label">Courier Slug</label>
                        <div className="aom-info-value-container">
                          <div 
                            className="aom-info-value aom-clickable" 
                            title={order.slug}
                            onClick={() => setInfoModal({ 
                              title: 'Courier Slug', 
                              content: order.slug || 'Not provided' 
                            })}
                          >
                            {order.slug || '—'}
                          </div>
                          <button 
                            className="aom-copy-btn-inline"
                            onClick={() => copyToClipboard(order.slug || '', 'courierSlug')}
                          >
                            {copiedField === 'courierSlug' ? <FiCheck size={14} /> : <FiCopy size={14} />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Items Section */}
              <div className="aom-section">
                <div className="aom-section-header" onClick={() => toggleSection('items')}>
                  <div className="aom-section-title">
                    <FiPackage size={20} />
                    <h3>Order Items ({Array.isArray(order.items) ? order.items.length : 0})</h3>
                  </div>
                  <button className="aom-expand-btn">
                    {expandedSections.items ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}
                  </button>
                </div>

                {expandedSections.items && (
                  <div className="aom-section-content">
                    <div className="aom-items-list">
                      {Array.isArray(order.items) && order.items.length > 0 ? (
                        order.items.map((item: any, index: number) => (
                          <div key={item._id || index} className="aom-item-card">
                            <div className="aom-item-image-container">
                              {item.productId?.image ? (
                                <img 
                                  src={item.productId.image} 
                                  alt={item.productId?.name || 'Product'} 
                                  className="aom-item-image"
                                />
                              ) : (
                                <div className="aom-item-image-placeholder">
                                  <FiPackage size={32} />
                                </div>
                              )}
                            </div>

                            <div className="aom-item-details">
                              <div className="aom-item-header">
                                <div 
                                  className="aom-item-name aom-clickable" 
                                  title={item.productId?.name || 'Unnamed product'}
                                  onClick={() => setInfoModal({ 
                                    title: 'Product Name', 
                                    content: item.productId?.name || 'Unnamed product' 
                                  })}
                                >
                                  {item.productId?.name || 'Unnamed product'}
                                </div>
                                <div 
                                  className="aom-item-line-total aom-clickable" 
                                  title={formatPrice((item.price || 0) * (item.quantity || 1))}
                                  onClick={() => setInfoModal({ 
                                    title: 'Line Total', 
                                    content: formatPrice((item.price || 0) * (item.quantity || 1)) 
                                  })}
                                >
                                  {formatPrice((item.price || 0) * (item.quantity || 1))}
                                </div>
                              </div>

                              <div className="aom-item-meta">
                                <span 
                                  className="aom-item-meta-item aom-clickable" 
                                  title={typeof item.productId === 'string' ? item.productId : (item.productId?._id || 'N/A')}
                                  onClick={() => setInfoModal({ 
                                    title: 'Product ID', 
                                    content: typeof item.productId === 'string' ? item.productId : (item.productId?._id || 'N/A') 
                                  })}
                                >
                                  ID: {typeof item.productId === 'string' ? item.productId : (item.productId?._id || 'N/A')}
                                </span>
                                <span className="aom-item-meta-separator">•</span>
                                <span 
                                  className="aom-item-meta-item aom-clickable" 
                                  title={item.productId?.meta?.category || item.productId?.category || 'N/A'}
                                  onClick={() => setInfoModal({ 
                                    title: 'Category', 
                                    content: item.productId?.meta?.category || item.productId?.category || 'N/A' 
                                  })}
                                >
                                  {item.productId?.meta?.category || item.productId?.category || 'N/A'}
                                </span>
                                <span className="aom-item-meta-separator">•</span>
                                <span 
                                  className="aom-item-meta-item aom-clickable" 
                                  title={item.productId?.measurement ? `${item.productId.measurement.num} ${item.productId.measurement.unit}` : item.productId?.measurement || 'N/A'}
                                  onClick={() => setInfoModal({ 
                                    title: 'Measurement', 
                                    content: item.productId?.measurement ? `${item.productId.measurement.num} ${item.productId.measurement.unit}` : item.productId?.measurement || 'N/A' 
                                  })}
                                >
                                  {item.productId?.measurement ? `${item.productId.measurement.num} ${item.productId.measurement.unit}` : item.productId?.measurement || 'N/A'}
                                </span>
                              </div>

                              <div className="aom-item-pricing">
                                <span 
                                  className="aom-item-quantity aom-clickable" 
                                  title={`Quantity: ${item.quantity}`}
                                  onClick={() => setInfoModal({ 
                                    title: 'Quantity', 
                                    content: String(item.quantity) 
                                  })}
                                >
                                  Qty: {item.quantity}
                                </span>
                                <span className="aom-item-separator">×</span>
                                <span 
                                  className="aom-item-unit-price aom-clickable" 
                                  title={formatPrice(item.price)}
                                  onClick={() => setInfoModal({ 
                                    title: 'Unit Price', 
                                    content: formatPrice(item.price) 
                                  })}
                                >
                                  {formatPrice(item.price)}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="aom-no-items">No items in this order</div>
                      )}
                    </div>

                    {/* Order Summary */}
                    <div className="aom-summary">
                      <div className="aom-summary-row">
                        <span className="aom-summary-label">Subtotal</span>
                        <span 
                          className="aom-summary-value aom-clickable" 
                          title={formatPrice((order.totalAmount || 0) - (order.shippingFee || 0))}
                          onClick={() => setInfoModal({ 
                            title: 'Subtotal', 
                            content: formatPrice((order.totalAmount || 0) - (order.shippingFee || 0)) 
                          })}
                        >
                          {formatPrice((order.totalAmount || 0) - (order.shippingFee || 0))}
                        </span>
                      </div>
                      <div className="aom-summary-row">
                        <span className="aom-summary-label">Shipping Fee</span>
                        <span 
                          className="aom-summary-value aom-clickable" 
                          title={formatPrice(order.shippingFee)}
                          onClick={() => setInfoModal({ 
                            title: 'Shipping Fee', 
                            content: formatPrice(order.shippingFee) 
                          })}
                        >
                          {formatPrice(order.shippingFee)}
                        </span>
                      </div>
                      <div className="aom-summary-row aom-summary-total">
                        <span className="aom-summary-label">Total</span>
                        <span 
                          className="aom-summary-value aom-clickable" 
                          title={formatPrice(order.totalAmount)}
                          onClick={() => setInfoModal({ 
                            title: 'Order Total', 
                            content: formatPrice(order.totalAmount) 
                          })}
                        >
                          {formatPrice(order.totalAmount)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Sticky Footer */}
        {order && !loading && (
          <div className="aom-footer">
            <button className="aom-btn aom-btn-ghost" onClick={onClose}>
              Close
            </button>
            <div className="aom-footer-actions">
              {/* Process Button - Show only when: Pending+COD OR Paid+Card */}
              {(() => {
                const status = (order.status || '').toLowerCase();
                const payment = (order.paymentMethod || '').toLowerCase();
                const showProcess = 
                  (status === 'pending' && (payment.includes('cash') || payment.includes('cod'))) ||
                  (status === 'paid' && payment.includes('card'));
                
                return showProcess ? (
                  <button 
                    className="aom-btn aom-btn-secondary" 
                    onClick={handleProcess} 
                    disabled={processing}
                  >
                    {processing ? 'Processing…' : 'Mark as Processing'}
                  </button>
                ) : null;
              })()}

              {/* Ship Button - Show only when status is Processing */}
              {(() => {
                const status = (order.status || '').toLowerCase();
                return status === 'processing' ? (
                  <button 
                    className="aom-btn aom-btn-primary" 
                    onClick={() => setShipOpen(true)}
                  >
                    <FiTruck size={16} />
                    Mark as Shipped
                  </button>
                ) : null;
              })()}
              {/* Cancel Button - Show when status is Pending or Paid */}
              {(() => {
                const status = (order.status || '').toLowerCase();
                return (status === 'pending' || status === 'paid') ? (
                  <button
                    className="aom-btn aom-btn-danger"
                    onClick={() => setCancelConfirm(true)}
                    disabled={processing}
                  >
                    Cancel Order
                  </button>
                ) : null;
              })()}
            </div>
          </div>
        )}

        {/* Ship Modal */}
        {shipOpen && (
          <ShipModal 
            orderId={orderId} 
            onClose={() => setShipOpen(false)} 
            onShipped={async () => { 
              setShipOpen(false); 
              await load(); 
              if (onUpdated) onUpdated(); 
            }} 
          />
        )}

        {/* Info Modal */}
        {infoModal && (
          <InfoModal 
            title={infoModal.title} 
            content={infoModal.content} 
            onClose={() => setInfoModal(null)} 
          />
        )}

        {/* Process Confirmation Modal */}
        {processConfirm && (
          <ConfirmModal
            isOpen={processConfirm}
            title="Process Order"
            message="Mark this order as Processing? This will move the order forward in the fulfillment workflow."
            icon={<FiPlay size={32} strokeWidth={2.5} />}
            confirmText="Mark as Processing"
            cancelText="Cancel"
            onConfirm={confirmProcess}
            onCancel={() => setProcessConfirm(false)}
          />
        )}
        {/* Cancel Confirmation Modal */}
        {cancelConfirm && (
          <ConfirmModal
            isOpen={cancelConfirm}
            title="Cancel Order"
            message="Are you sure you want to cancel this order? This action cannot be undone."
            icon={<FiInfo size={32} strokeWidth={2.5} />}
            confirmText="Cancel Order"
            cancelText="Keep Order"
            onConfirm={confirmCancel}
            onCancel={() => setCancelConfirm(false)}
          />
        )}
      </div>
    </div>
  );
};

// Info Modal Component
interface InfoModalProps {
  title: string;
  content: string;
  onClose: () => void;
}

const InfoModal: React.FC<InfoModalProps> = ({ title, content, onClose }) => {
  // Check if content is an image URL
  const isImage = content.startsWith('http') && (
    content.includes('cloudinary') || 
    content.match(/\.(jpg|jpeg|png|gif|webp|bmp)$/i)
  );

  return (
    <div className="aom-info-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`aom-info-card ${isImage ? 'aom-info-card-image' : ''}`} role="dialog" aria-modal="true">
        <div className="aom-info-header">
          <div className="aom-info-icon">
            <FiInfo size={24} />
          </div>
          <h3 className="aom-info-title">{title}</h3>
        </div>
        <div className="aom-info-body">
          {isImage ? (
            <img src={content} alt={title} className="aom-info-image" />
          ) : (
            <p className="aom-info-content">{content}</p>
          )}
        </div>
        <div className="aom-info-footer">
          <button className="aom-info-btn" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminOrderModal;
