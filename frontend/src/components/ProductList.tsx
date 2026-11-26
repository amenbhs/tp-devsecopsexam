import type { Product } from '../types';
import ProductCard from './ProductCard';

interface ProductListProps {
  products: Product[];
  emptyMessage?: string;
  dark?: boolean;
}

export default function ProductList({ products, emptyMessage = 'Aucun produit trouvé', dark = false }: ProductListProps) {
  if (products.length === 0) {
    return (
      <div className={`flex min-h-[200px] items-center justify-center rounded-2xl p-8 ${
        dark ? 'bg-slate-800 text-slate-400' : 'bg-white text-slate-500'
      }`}>
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} dark={dark} />
      ))}
    </div>
  );
}
