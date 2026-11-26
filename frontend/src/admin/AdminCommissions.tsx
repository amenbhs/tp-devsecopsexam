import { useEffect, useState } from 'react';
import { adminService } from '../services/adminService';
import type { Commission } from '../types';
import { formatPrice } from '../utils/format';

export default function AdminCommissions() {
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({});

  useEffect(() => {
    adminService.getCommissions().then(setCommissions);
    adminService.getStatistics().then(setStats);
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Commissions</h2>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Total ventes</p>
          <p className="text-2xl font-bold">{formatPrice(stats.totalRevenue || 0)}</p>
        </div>
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Total commissions</p>
          <p className="text-2xl font-bold text-primary">{formatPrice(stats.totalCommissions || 0)}</p>
        </div>
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Commissions ce mois</p>
          <p className="text-2xl font-bold">{formatPrice(stats.monthlyCommissions || 0)}</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">Commande</th>
              <th className="px-4 py-3 text-left">Montant commande</th>
              <th className="px-4 py-3 text-left">Taux</th>
              <th className="px-4 py-3 text-left">Commission</th>
              <th className="px-4 py-3 text-left">Vendeur</th>
              <th className="px-4 py-3 text-left">Date</th>
            </tr>
          </thead>
          <tbody>
            {commissions.map((c) => (
              <tr key={c.id} className="border-b">
                <td className="px-4 py-3 font-medium">{c.orderNumber}</td>
                <td className="px-4 py-3">{formatPrice(c.orderTotal)}</td>
                <td className="px-4 py-3">{c.commissionRate}%</td>
                <td className="px-4 py-3 text-primary font-medium">{formatPrice(c.commissionAmount)}</td>
                <td className="px-4 py-3">{formatPrice(c.sellerAmount)}</td>
                <td className="px-4 py-3">{new Date(c.createdAt).toLocaleDateString('fr-FR')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
