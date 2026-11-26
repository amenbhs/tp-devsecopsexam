import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { productService, categoryService } from '../services/productService';
import type { Product, Category } from '../types';
import { formatPrice } from '../utils/format';
import { getErrorMessage } from '../services/api';
import toast from 'react-hot-toast';

const emptyForm = {
  name: '', description: '', price: '', discountPrice: '', stock: '', reference: '',
  image: '', active: true, categoryId: '',
};

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);

  const load = () => {
    productService.getAll({ activeOnly: 'false' }).then(setProducts);
    categoryService.getAll(false).then(setCategories);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (p: Product) => {
    setEditId(p.id);
    setForm({
      name: p.name, description: p.description || '', price: String(p.price),
      discountPrice: p.discountPrice ? String(p.discountPrice) : '', stock: String(p.stock),
      reference: p.reference || '', image: p.image || '', active: p.active,
      categoryId: String(p.categoryId || ''),
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: form.name, description: form.description,
      price: Number(form.price), discountPrice: form.discountPrice ? Number(form.discountPrice) : undefined,
      stock: Number(form.stock), reference: form.reference, image: form.image,
      active: form.active, categoryId: Number(form.categoryId),
    };
    try {
      if (editId) await productService.update(editId, data);
      else await productService.create(data);
      toast.success(editId ? 'Produit mis à jour' : 'Produit créé');
      setShowForm(false);
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Supprimer ce produit ?')) return;
    try {
      await productService.delete(id);
      toast.success('Produit supprimé');
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold">Gestion des produits</h2>
        <button onClick={openCreate} className="flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark">
          <Plus className="h-4 w-4" /> Ajouter
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 rounded-xl bg-white p-6 shadow-sm space-y-4">
          <h3 className="font-semibold">{editId ? 'Modifier' : 'Nouveau'} produit</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <input required placeholder="Nom" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
            <input placeholder="Référence" value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
            <input required type="number" step="0.01" placeholder="Prix" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
            <input type="number" step="0.01" placeholder="Prix promo" value={form.discountPrice} onChange={(e) => setForm({ ...form, discountPrice: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
            <input required type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
            <select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="rounded-lg border px-3 py-2 text-sm">
              <option value="">Catégorie</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input placeholder="URL image" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="sm:col-span-2 rounded-lg border px-3 py-2 text-sm" />
            <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-2 rounded-lg border px-3 py-2 text-sm" rows={2} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
            Actif
          </label>
          <div className="flex gap-2">
            <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-sm text-white">Enregistrer</button>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border px-4 py-2 text-sm">Annuler</button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">Produit</th>
              <th className="px-4 py-3 text-left">Prix</th>
              <th className="px-4 py-3 text-left">Stock</th>
              <th className="px-4 py-3 text-left">Catégorie</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={p.image || 'https://picsum.photos/40/40'} alt="" className="h-10 w-10 rounded object-cover" />
                    <span className="font-medium">{p.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3">{formatPrice(p.effectivePrice)}</td>
                <td className={`px-4 py-3 ${p.stock <= 5 ? 'text-danger font-medium' : ''}`}>{p.stock}</td>
                <td className="px-4 py-3">{p.categoryName}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => openEdit(p)} className="mr-2 text-primary hover:text-primary-dark"><Pencil className="inline h-4 w-4" /></button>
                  <button onClick={() => handleDelete(p.id)} className="text-danger hover:text-red-700"><Trash2 className="inline h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
