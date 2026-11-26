import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Search, Menu, X, LogOut, LayoutDashboard, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
      setMobileOpen(false);
    }
  };

  const navLinks = [
    { to: '/', label: 'Accueil' },
    { to: '/products', label: 'Produits' },
  ];

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${
      scrolled ? 'glass shadow-lg shadow-indigo-100/50' : 'bg-white/80 backdrop-blur-md'
    }`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="group flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200 transition group-hover:scale-105">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <span className="hidden text-xl font-extrabold tracking-tight sm:inline">
              <span className="text-slate-900">Ma</span>
              <span className="text-indigo-600">Boutique</span>
            </span>
          </Link>

          <form onSubmit={handleSearch} className="hidden flex-1 max-w-lg md:flex">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher un produit..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm transition focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </form>

          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-600">
                {link.label}
              </Link>
            ))}
            {isAuthenticated && (
              <>
                <Link to="/orders" className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-600">
                  Commandes
                </Link>
                {isAdmin && (
                  <Link to="/admin" className="flex items-center gap-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-sm font-bold text-white shadow-md shadow-amber-200">
                    <LayoutDashboard className="h-4 w-4" /> Admin
                  </Link>
                )}
              </>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <Link to="/cart" className="relative rounded-xl p-2.5 text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-600">
                  <ShoppingBag className="h-5 w-5" />
                  {itemCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 text-[10px] font-bold text-white">
                      {itemCount}
                    </span>
                  )}
                </Link>
                <Link to="/profile" className="hidden rounded-xl p-2.5 text-slate-600 transition hover:bg-indigo-50 sm:block">
                  <User className="h-5 w-5" />
                </Link>
                <button onClick={logout} className="hidden rounded-xl p-2.5 text-slate-600 transition hover:bg-red-50 hover:text-red-600 sm:block" title="Déconnexion">
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              <div className="hidden gap-2 sm:flex">
                <Link to="/login" className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">
                  Connexion
                </Link>
                <Link to="/register" className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-bold text-white shadow-md shadow-indigo-200 transition hover:shadow-lg">
                  <Sparkles className="mr-1 inline h-4 w-4" />Inscription
                </Link>
              </div>
            )}
            <button className="rounded-xl p-2.5 md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-100 py-4 md:hidden">
            <form onSubmit={handleSearch} className="mb-4">
              <input type="text" placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border px-4 py-2.5 text-sm" />
            </form>
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 font-medium hover:bg-indigo-50">{link.label}</Link>
              ))}
              {isAuthenticated ? (
                <>
                  <Link to="/cart" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 hover:bg-indigo-50">Panier ({itemCount})</Link>
                  <Link to="/orders" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 hover:bg-indigo-50">Commandes</Link>
                  <Link to="/profile" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 hover:bg-indigo-50">Profil</Link>
                  {isAdmin && <Link to="/admin" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 hover:bg-indigo-50">Administration</Link>}
                  <button onClick={() => { logout(); setMobileOpen(false); }} className="rounded-xl px-3 py-2.5 text-left text-red-600 hover:bg-red-50">Déconnexion</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 hover:bg-indigo-50">Connexion</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 hover:bg-indigo-50">Inscription</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
