import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { productService } from '../services/productService';
import type { Product } from '../types';
import { formatPrice } from '../utils/format';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  useEffect(() => {
    if (id) productService.getById(Number(id)).then(setProduct);
  }, [id]);

  if (!product) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const hasDiscount = product.discountPrice && product.discountPrice < product.price;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Connectez-vous pour ajouter au panier');
      return;
    }
    await addToCart(product.id, quantity);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 rounded-xl bg-white p-6 shadow-sm lg:grid-cols-2 lg:p-8">
        <div className="aspect-square overflow-hidden rounded-xl bg-gray-100">
          <img
            src={product.image || 'https://picsum.photos/600/600'}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div>
          <p className="text-sm text-gray-500">{product.categoryName}</p>
          <h1 className="mt-2 text-3xl font-bold">{product.name}</h1>
          {product.reference && (
            <p className="mt-1 text-sm text-gray-400">Réf: {product.reference}</p>
          )}

          <div className="mt-4 flex items-center gap-3">
            <span className="text-3xl font-bold text-primary">{formatPrice(product.effectivePrice)}</span>
            {hasDiscount && (
              <span className="text-xl text-gray-400 line-through">{formatPrice(product.price)}</span>
            )}
          </div>

          <p className={`mt-2 text-sm font-medium ${product.stock > 0 ? 'text-success' : 'text-danger'}`}>
            {product.stock > 0 ? `En stock (${product.stock} disponibles)` : 'Rupture de stock'}
          </p>

          <p className="mt-6 text-gray-600 leading-relaxed">{product.description}</p>

          {product.stock > 0 && (
            <div className="mt-8">
              <label className="mb-2 block text-sm font-medium">Quantité</label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="rounded-lg border p-2 hover:bg-gray-50"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center text-lg font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="rounded-lg border p-2 hover:bg-gray-50"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 font-semibold text-white hover:bg-primary-dark sm:w-auto sm:px-8"
              >
                <ShoppingCart className="h-5 w-5" />
                Ajouter au panier
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
