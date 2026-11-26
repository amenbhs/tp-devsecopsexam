import { Link } from 'react-router-dom';
import { ShoppingCart, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto bg-gray-900 text-gray-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
              <ShoppingCart className="h-6 w-6 text-primary" />
              MaBoutique
            </div>
            <p className="text-sm text-gray-400">
              Votre boutique en ligne moderne. Qualité, prix compétitifs et livraison rapide partout en Tunisie.
            </p>
          </div>
          <div>
            <h3 className="mb-4 font-semibold text-white">Navigation</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-white">Accueil</Link></li>
              <li><Link to="/products" className="hover:text-white">Produits</Link></li>
              <li><Link to="/cart" className="hover:text-white">Panier</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="mb-4 font-semibold text-white">Compte</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/login" className="hover:text-white">Connexion</Link></li>
              <li><Link to="/register" className="hover:text-white">Inscription</Link></li>
              <li><Link to="/orders" className="hover:text-white">Mes commandes</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="mb-4 font-semibold text-white">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2"><Phone className="h-4 w-4" /> +216 70 000 000</li>
              <li className="flex items-center gap-2"><Mail className="h-4 w-4" /> contact@maboutique.tn</li>
              <li className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Tunis, Tunisie</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-gray-800 pt-8 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} MaBoutique. Tous droits réservés.
        </div>
      </div>
    </footer>
  );
}
