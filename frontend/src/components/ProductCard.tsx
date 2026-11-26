import { Link } from 'react-router-dom';
import { ShoppingCart, Eye, Star } from 'lucide-react';
import type { Product } from '../types';
import { formatPrice } from '../utils/format';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

interface ProductCardProps {
  product: Product;
  dark?: boolean;
}

export default function ProductCard({ product, dark = false }: ProductCardProps) {
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round((1 - product.discountPrice! / product.price) * 100)
    : 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Connectez-vous pour ajouter au panier');
      return;
    }
    if (product.stock <= 0) {
      toast.error('Produit en rupture de stock');
      return;
    }
    await addToCart(product.id);
  };

  return (
    <div className={`card-hover group overflow-hidden rounded-2xl ${
      dark ? 'bg-slate-800 ring-1 ring-slate-700' : 'bg-white ring-1 ring-slate-100 shadow-sm'
    }`}>
      <Link to={`/products/${product.id}`} className="relative block aspect-square overflow-hidden">
        <img
          src={product.image || 'https://picsum.photos/400/400'}
          alt={product.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />

        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-xl bg-gradient-to-r from-red-500 to-pink-500 px-2.5 py-1 text-xs font-bold text-white shadow-lg">
            -{discountPercent}%
          </span>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="absolute right-3 top-3 rounded-xl bg-amber-500 px-2.5 py-1 text-xs font-bold text-white">
            Stock faible
          </span>
        )}
        {product.stock <= 0 && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/50">
            <span className="rounded-xl bg-white/90 px-4 py-2 text-sm font-bold text-slate-800">Rupture</span>
          </span>
        )}

        <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-lg bg-black/60 px-2 py-1 text-xs text-white backdrop-blur-sm">
          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
          {product.salesCount || 0} vendus
        </div>
      </Link>

      <div className="p-4">
        <p className={`text-xs font-medium uppercase tracking-wide ${dark ? 'text-indigo-400' : 'text-indigo-600'}`}>
          {product.categoryName}
        </p>
        <Link to={`/products/${product.id}`}>
          <h3 className={`mt-1 font-bold line-clamp-2 transition group-hover:text-indigo-600 ${dark ? 'text-white' : 'text-slate-900'}`}>
            {product.name}
          </h3>
        </Link>
        <div className="mt-3 flex items-baseline gap-2">
          <span className={`text-xl font-extrabold ${dark ? 'text-indigo-400' : 'text-indigo-600'}`}>
            {formatPrice(product.effectivePrice)}
          </span>
          {hasDiscount && (
            <span className={`text-sm line-through ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        <div className="mt-4 flex gap-2">
          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-200 transition hover:shadow-lg hover:shadow-indigo-300 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
          >
            <ShoppingCart className="h-4 w-4" />
            Ajouter
          </button>
          <Link
            to={`/products/${product.id}`}
            className={`flex items-center justify-center rounded-xl px-3 py-2.5 transition ${
              dark ? 'bg-slate-700 text-white hover:bg-slate-600' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Eye className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
