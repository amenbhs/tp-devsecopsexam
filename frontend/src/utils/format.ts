export function formatPrice(price: number): string {
  return `${Number(price).toFixed(2)} DT`;
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: 'En attente',
  CONFIRMED: 'Confirmée',
  PREPARING: 'En préparation',
  SHIPPED: 'Expédiée',
  DELIVERED: 'Livrée',
  CANCELLED: 'Annulée',
};

export const ORDER_STATUS_STEPS = ['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'DELIVERED'];

export function getOrderStepIndex(status: string): number {
  if (status === 'CANCELLED') return -1;
  return ORDER_STATUS_STEPS.indexOf(status);
}
