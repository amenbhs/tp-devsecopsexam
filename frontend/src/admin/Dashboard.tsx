import { useEffect, useState } from 'react';
import { DollarSign, ShoppingBag, Users, Package, AlertTriangle, Clock } from 'lucide-react';
import { adminService } from '../services/adminService';
import type { Dashboard } from '../types';
import { formatPrice } from '../utils/format';

export default function AdminDashboard() {
  const [data, setData] = useState<Dashboard | null>(null);

  useEffect(() => {
    adminService.getDashboard().then(setData);
  }, []);

  if (!data) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const stats = [
    { label: "Chiffre d'affaires", value: formatPrice(data.totalRevenue), icon: DollarSign, color: 'text-green-600 bg-green-50' },
    { label: 'Commandes', value: data.totalOrders, icon: ShoppingBag, color: 'text-blue-600 bg-blue-50' },
    { label: 'Clients', value: data.totalClients, icon: Users, color: 'text-purple-600 bg-purple-50' },
    { label: 'Produits', value: data.totalProducts, icon: Package, color: 'text-amber-600 bg-amber-50' },
  ];

  const alerts = [
    { label: "Commandes aujourd'hui", value: data.ordersToday, icon: Clock },
    { label: 'Produits presque épuisés', value: data.lowStockProducts, icon: AlertTriangle },
    { label: 'Commandes en attente', value: data.pendingOrders, icon: ShoppingBag },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl bg-white p-6 shadow-sm">
            <div className={`mb-3 inline-flex rounded-lg p-2 ${stat.color}`}>
              <stat.icon className="h-5 w-5" />
            </div>
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="text-2xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {alerts.map((alert) => (
          <div key={alert.label} className="rounded-xl bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <alert.icon className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">{alert.label}</p>
                <p className="text-xl font-bold">{alert.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {data.topProducts.length > 0 && (
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold">Produits les plus vendus</h2>
          <div className="space-y-3">
            {data.topProducts.slice(0, 5).map((p, i) => (
              <div key={p.id} className="flex items-center justify-between text-sm">
                <span>{i + 1}. {p.name}</span>
                <span className="text-gray-500">{p.salesCount} ventes</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
