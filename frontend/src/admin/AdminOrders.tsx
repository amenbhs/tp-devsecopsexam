import { useEffect, useState } from 'react';
import { orderService } from '../services/orderService';
import type { Order, OrderStatus } from '../types';
import { formatPrice, ORDER_STATUS_LABELS } from '../utils/format';
import { getErrorMessage } from '../services/api';
import toast from 'react-hot-toast';

const STATUSES: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);

  const load = () => orderService.getAllAdmin().then(setOrders);
  useEffect(() => { load(); }, []);

  const updateStatus = async (id: number, status: OrderStatus) => {
    try {
      await orderService.updateStatus(id, status);
      toast.success('Statut mis à jour');
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div>
      <h2 className="mb-6 text-xl font-bold">Gestion des commandes</h2>
      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">N° Commande</th>
              <th className="px-4 py-3 text-left">Client</th>
              <th className="px-4 py-3 text-left">Total</th>
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">Statut</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b">
                <td className="px-4 py-3 font-medium">{order.orderNumber}</td>
                <td className="px-4 py-3">{order.clientName || `${order.firstName} ${order.lastName}`}</td>
                <td className="px-4 py-3">{formatPrice(order.total)}</td>
                <td className="px-4 py-3">{new Date(order.createdAt).toLocaleDateString('fr-FR')}</td>
                <td className="px-4 py-3">
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                    className="rounded-lg border px-2 py-1 text-sm"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
