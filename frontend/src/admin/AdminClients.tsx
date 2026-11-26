import { useEffect, useState } from 'react';
import { adminService } from '../services/adminService';
import type { UserProfile } from '../types';

export default function AdminClients() {
  const [clients, setClients] = useState<UserProfile[]>([]);

  useEffect(() => {
    adminService.getClients().then(setClients);
  }, []);

  return (
    <div>
      <h2 className="mb-6 text-xl font-bold">Clients ({clients.length})</h2>
      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">Nom</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Téléphone</th>
              <th className="px-4 py-3 text-left">Ville</th>
              <th className="px-4 py-3 text-left">Inscription</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => (
              <tr key={c.id} className="border-b">
                <td className="px-4 py-3 font-medium">{c.firstName} {c.lastName}</td>
                <td className="px-4 py-3">{c.email}</td>
                <td className="px-4 py-3">{c.phone || '-'}</td>
                <td className="px-4 py-3">{c.city || '-'}</td>
                <td className="px-4 py-3">{c.createdAt ? new Date(c.createdAt).toLocaleDateString('fr-FR') : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
