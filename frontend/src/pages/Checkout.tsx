import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { formatPrice } from '../utils/format';
import { getErrorMessage } from '../services/api';
import toast from 'react-hot-toast';

export default function Checkout() {
  const { cart, refreshCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    deliveryMode: 'Standard',
    paymentMode: 'Paiement à la livraison',
  });

  if (!cart || cart.items.length === 0) {
    navigate('/cart');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const order = await orderService.create(form);
      await refreshCart();
      toast.success('Commande créée avec succès !');
      navigate(`/orders/${order.id}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold">Finaliser la commande</h1>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-semibold">Informations de livraison</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {(['firstName', 'lastName', 'phone', 'address', 'city', 'postalCode'] as const).map((field) => (
                <div key={field} className={field === 'address' ? 'sm:col-span-2' : ''}>
                  <label className="mb-1 block text-sm capitalize">
                    {field === 'firstName' ? 'Prénom' : field === 'lastName' ? 'Nom' : field === 'phone' ? 'Téléphone' : field === 'postalCode' ? 'Code postal' : field === 'city' ? 'Ville' : 'Adresse'}
                  </label>
                  <input
                    required
                    value={form[field]}
                    onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                    className="w-full rounded-lg border px-3 py-2 text-sm focus:border-primary focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-semibold">Mode de livraison</h2>
            <select
              value={form.deliveryMode}
              onChange={(e) => setForm({ ...form, deliveryMode: e.target.value })}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            >
              <option value="Standard">Livraison standard (2-4 jours)</option>
              <option value="Express">Livraison express (24h)</option>
            </select>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-semibold">Mode de paiement</h2>
            <select
              value={form.paymentMode}
              onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            >
              <option value="Paiement à la livraison">Paiement à la livraison</option>
            </select>
          </div>
        </div>

        <div className="h-fit rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold">Récapitulatif</h2>
          {cart.items.map((item) => (
            <div key={item.id} className="mb-2 flex justify-between text-sm">
              <span>{item.productName} × {item.quantity}</span>
              <span>{formatPrice(item.subtotal)}</span>
            </div>
          ))}
          <div className="mt-4 space-y-2 border-t pt-4 text-sm">
            <div className="flex justify-between"><span>Sous-total</span><span>{formatPrice(cart.subtotal)}</span></div>
            <div className="flex justify-between"><span>Livraison</span><span>{formatPrice(cart.shippingCost)}</span></div>
            <div className="flex justify-between text-lg font-bold"><span>Total</span><span className="text-primary">{formatPrice(cart.total)}</span></div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-lg bg-primary py-3 font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
          >
            {loading ? 'Traitement...' : 'Confirmer la commande'}
          </button>
        </div>
      </form>
    </div>
  );
}
