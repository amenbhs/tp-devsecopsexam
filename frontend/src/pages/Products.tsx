import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductList from '../components/ProductList';
import { productService, categoryService } from '../services/productService';
import type { Product, Category } from '../types';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const categoryId = searchParams.get('categoryId') || '';
  const sort = searchParams.get('sort') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  useEffect(() => {
    categoryService.getAll().then(setCategories);
  }, []);

  useEffect(() => {
    setLoading(true);
    productService
      .getAll({
        search: search || undefined,
        categoryId: categoryId ? Number(categoryId) : undefined,
        sort: sort || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
      })
      .then(setProducts)
      .finally(() => setLoading(false));
  }, [search, categoryId, sort, minPrice, maxPrice]);

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    setSearchParams(params);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold">Catalogue produits</h1>

      <div className="flex flex-col gap-8 lg:flex-row">
        <aside className="w-full shrink-0 rounded-xl bg-white p-6 shadow-sm lg:w-64">
          <h2 className="mb-4 font-semibold">Filtres</h2>

          <div className="mb-4">
            <label className="mb-1 block text-sm text-gray-600">Recherche</label>
            <input
              type="text"
              defaultValue={search}
              onKeyDown={(e) => e.key === 'Enter' && updateParam('search', (e.target as HTMLInputElement).value)}
              placeholder="Nom du produit..."
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
          </div>

          <div className="mb-4">
            <label className="mb-1 block text-sm text-gray-600">Catégorie</label>
            <select
              value={categoryId}
              onChange={(e) => updateParam('categoryId', e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            >
              <option value="">Toutes</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="mb-4 grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-sm text-gray-600">Prix min</label>
              <input
                type="number"
                value={minPrice}
                onChange={(e) => updateParam('minPrice', e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
                placeholder="0"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-gray-600">Prix max</label>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => updateParam('maxPrice', e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
                placeholder="999"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm text-gray-600">Tri</label>
            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            >
              <option value="">Par défaut</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
              <option value="newest">Nouveauté</option>
              <option value="popular">Popularité</option>
            </select>
          </div>
        </aside>

        <div className="flex-1">
          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : (
            <>
              <p className="mb-4 text-sm text-gray-500">{products.length} produit(s) trouvé(s)</p>
              <ProductList products={products} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
