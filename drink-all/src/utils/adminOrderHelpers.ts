export function canMarkReadyForPickup(status?: string | null, paymentMethod?: string | null): boolean {
  if (!status || !paymentMethod) return false;
  const s = String(status).toLowerCase();
  const pm = String(paymentMethod).toLowerCase();
  // Only allow if status is For Pickup and the order is using Pick Up payment method
  return s === 'for pickup' && (pm.includes('pick') || pm.includes('pickup'));
}

export default canMarkReadyForPickup;

export function canMarkPickedUp(status?: string | null, paymentMethod?: string | null): boolean {
  if (!status || !paymentMethod) return false;
  const s = String(status).toLowerCase();
  const pm = String(paymentMethod).toLowerCase();
  // Only allow marking as picked up if the order is already Ready For Pickup and payment was pickup
  return s === 'ready for pickup' && (pm.includes('pick') || pm.includes('pickup'));
}
