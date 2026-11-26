import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Sparkles, TrendingUp, Tag, Truck, Shield, CreditCard,
  Star, Zap, Shirt, Footprints, Gem, Smartphone, Home as HomeIcon, Heart,
} from 'lucide-react';
import ProductList from '../components/ProductList';
import { productService, categoryService } from '../services/productService';
import type { Product, Category } from '../types';

const categoryIcons: Record<string, typeof Shirt> = {
  'Vêtements': Shirt,
  'Chaussures': Footprints,
  'Accessoires': Gem,
  'Électronique': Smartphone,
  'Maison': HomeIcon,
  'Beauté': Heart,
};

const categoryColors: Record<string, string> = {
  'Vêtements': 'from-blue-500 to-indigo-600',
  'Chaussures': 'from-amber-500 to-orange-600',
  'Accessoires': 'from-pink-500 to-rose-600',
  'Électronique': 'from-violet-500 to-purple-600',
  'Maison': 'from-emerald-500 to-teal-600',
  'Beauté': 'from-fuchsia-500 to-pink-600',
};

export default function Home() {
  const [popular, setPopular] = useState<Product[]>([]);
  const [newProducts, setNewProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [promoProducts, setPromoProducts] = useState<Product[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);

  useEffect(() => {
    Promise.all([
      productService.getPopular(),
      productService.getNew(),
      categoryService.getAll(),
      productService.getAll(),
    ]).then(([pop, newest, cats, all]) => {
      setPopular(pop);
      setNewProducts(newest);
      setCategories(cats);
      setTotalProducts(all.length);
      setPromoProducts(all.filter((p) => p.discountPrice && p.discountPrice < p.price).slice(0, 8));
    });
  }, []);

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="hero-gradient relative min-h-[85vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="animate-float absolute -left-20 top-20 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
          <div className="animate-float-delayed absolute -right-20 bottom-20 h-96 w-96 rounded-full bg-pink-500/20 blur-3xl" />
          <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/10 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="animate-fade-up text-white">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm backdrop-blur-sm">
                <Sparkles className="h-4 w-4 text-amber-300" />
                Collection 2026 · {totalProducts}+ produits
              </span>
              <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Shopping moderne,
                <span className="mt-2 block gradient-text animate-shimmer bg-gradient-to-r from-indigo-300 via-pink-300 to-amber-300">
                  livré chez vous
                </span>
              </h1>
              <p className="mt-6 max-w-lg text-lg text-indigo-100/90">
                Découvrez mode, tech, beauté et maison. Livraison rapide en Tunisie, paiement à la livraison.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/products"
                  className="group inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 font-bold text-indigo-700 shadow-xl shadow-indigo-900/30 transition hover:scale-105 hover:shadow-2xl"
                >
                  Explorer
                  <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/products?sort=popular"
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/30 px-8 py-4 font-semibold text-white backdrop-blur-sm transition hover:bg-white/10"
                >
                  <TrendingUp className="h-5 w-5" />
                  Top ventes
                </Link>
              </div>
            </div>

            <div className="relative hidden lg:block animate-fade-up" style={{ animationDelay: '0.2s' }}>
              <div className="grid grid-cols-2 gap-4">
                {popular.slice(0, 4).map((p, i) => (
                  <Link
                    key={p.id}
                    to={`/products/${p.id}`}
                    className={`card-hover overflow-hidden rounded-2xl bg-white/10 p-3 backdrop-blur-md ${i % 2 === 1 ? 'mt-8' : ''}`}
                  >
                    <img src={p.image} alt={p.name} className="aspect-square rounded-xl object-cover" />
                    <p className="mt-2 truncate text-sm font-medium text-white">{p.name}</p>
                    <p className="text-xs text-indigo-200">{p.effectivePrice} DT</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features bar */}
      <section className="relative z-10 -mt-8 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="glass grid gap-4 rounded-2xl p-6 shadow-xl sm:grid-cols-3">
          {[
            { icon: Truck, title: 'Livraison rapide', desc: '2-4 jours partout en Tunisie' },
            { icon: Shield, title: 'Paiement sécurisé', desc: 'Paiement à la livraison' },
            { icon: CreditCard, title: 'Meilleurs prix', desc: 'Promotions toute l\'année' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-4 rounded-xl p-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-200">
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <p className="font-bold text-slate-800">{title}</p>
                <p className="text-sm text-slate-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <span className="text-sm font-bold uppercase tracking-wider text-indigo-600">Catégories</span>
          <h2 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">Parcourir par univers</h2>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => {
            const Icon = categoryIcons[cat.name] || Tag;
            const gradient = categoryColors[cat.name] || 'from-slate-500 to-slate-600';
            return (
              <Link
                key={cat.id}
                to={`/products?categoryId=${cat.id}`}
                className="card-hover group rounded-2xl bg-white p-5 text-center shadow-sm ring-1 ring-slate-100"
              >
                <div className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg transition group-hover:scale-110`}>
                  <Icon className="h-7 w-7" />
                </div>
                <span className="text-sm font-bold text-slate-800 group-hover:text-indigo-600">{cat.name}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Promotions */}
      {promoProducts.length > 0 && (
        <section className="bg-gradient-to-br from-amber-50 via-orange-50 to-pink-50 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-600">
                  <Zap className="h-3 w-3" /> Offres limitées
                </span>
                <h2 className="mt-3 text-3xl font-extrabold text-slate-900">Promotions flash</h2>
              </div>
              <Link to="/products" className="flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800">
                Tout voir <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ProductList products={promoProducts} />
          </div>
        </section>
      )}

      {/* Popular */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1 text-sm font-bold uppercase tracking-wider text-indigo-600">
              <Star className="h-4 w-4 fill-current" /> Best-sellers
            </span>
            <h2 className="mt-2 text-3xl font-extrabold text-slate-900">Les plus populaires</h2>
          </div>
          <Link to="/products?sort=popular" className="flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800">
            Voir tout <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ProductList products={popular} />
      </section>

      {/* New */}
      <section className="bg-slate-900 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1 text-sm font-bold uppercase tracking-wider text-indigo-400">
                <Sparkles className="h-4 w-4" /> Nouveautés
              </span>
              <h2 className="mt-2 text-3xl font-extrabold text-white">Derniers arrivages</h2>
            </div>
            <Link to="/products?sort=newest" className="flex items-center gap-1 font-semibold text-indigo-400 hover:text-indigo-300">
              Voir tout <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ProductList products={newProducts} dark />
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 p-10 text-center text-white sm:p-16">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
          <div className="relative">
            <h2 className="text-3xl font-extrabold sm:text-4xl">Prêt à shopper ?</h2>
            <p className="mx-auto mt-4 max-w-xl text-indigo-100">
              Rejoignez des milliers de clients satisfaits. Inscrivez-vous gratuitement et profitez de la livraison à domicile.
            </p>
            <Link
              to="/register"
              className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 font-bold text-indigo-700 shadow-xl transition hover:scale-105"
            >
              Créer un compte <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
