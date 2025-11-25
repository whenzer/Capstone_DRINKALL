export function canCancelOrderStatus(status?: string | null): boolean {
  if (!status) return false;
  const s = String(status).toLowerCase();
  // Orders that can be cancelled from the customer UI: Pending (to pay), Paid (refund flow), and For Pickup
  return s === 'pending' || s === 'paid' || s === 'for pickup';
}

export default canCancelOrderStatus;
