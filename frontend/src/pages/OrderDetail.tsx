import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { orderService } from '../services/orderService';
import type { Order } from '../types';
import { formatPrice, ORDER_STATUS_LABELS, ORDER_STATUS_STEPS, getOrderStepIndex } from '../utils/format';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (id) orderService.getById(Number(id)).then(setOrder);
  }, [id]);

  if (!order) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const currentStep = getOrderStepIndex(order.status);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to="/orders" className="mb-4 inline-block text-sm text-primary hover:underline">
        ← Retour aux commandes
      </Link>

      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{order.orderNumber}</h1>
            <p className="text-gray-500">
              {new Date(order.createdAt).toLocaleDateString('fr-FR', {
                day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
              })}
            </p>
          </div>
          <span className="rounded-full bg-blue-100 px-4 py-1 text-sm font-medium text-blue-700">
            {ORDER_STATUS_LABELS[order.status]}
          </span>
        </div>

        {order.status !== 'CANCELLED' && (
          <div className="mb-8">
            <h2 className="mb-4 font-semibold">Suivi de commande</h2>
            <div className="flex flex-wrap gap-2">
              {ORDER_STATUS_STEPS.map((step, index) => (
                <div key={step} className="flex items-center gap-2">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm ${
                    index <= currentStep ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'
                  }`}>
                    {index <= currentStep ? <Check className="h-4 w-4" /> : index + 1}
                  </div>
                  <span className={`text-sm ${index <= currentStep ? 'font-medium' : 'text-gray-400'}`}>
                    {ORDER_STATUS_LABELS[step]}
                  </span>
                  {index < ORDER_STATUS_STEPS.length - 1 && (
                    <div className={`mx-2 h-0.5 w-8 ${index < currentStep ? 'bg-primary' : 'bg-gray-200'}`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div>
            <h3 className="mb-2 font-semibold">Livraison</h3>
            <p className="text-sm text-gray-600">{order.firstName} {order.lastName}</p>
            <p className="text-sm text-gray-600">{order.phone}</p>
            <p className="text-sm text-gray-600">{order.address}, {order.city} {order.postalCode}</p>
          </div>
          <div>
            <h3 className="mb-2 font-semibold">Paiement</h3>
            <p className="text-sm text-gray-600">{order.paymentMode}</p>
            <p className="text-sm text-gray-600">{order.deliveryMode}</p>
          </div>
        </div>

        <h3 className="mb-4 font-semibold">Articles</h3>
        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span>{item.productName} × {item.quantity}</span>
              <span>{formatPrice(item.subtotal)}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-2 border-t pt-4">
          <div className="flex justify-between text-sm"><span>Sous-total</span><span>{formatPrice(order.subtotal)}</span></div>
          <div className="flex justify-between text-sm"><span>Livraison</span><span>{formatPrice(order.shippingCost)}</span></div>
          <div className="flex justify-between text-lg font-bold"><span>Total</span><span className="text-primary">{formatPrice(order.total)}</span></div>
        </div>
      </div>
    </div>
  );
}
