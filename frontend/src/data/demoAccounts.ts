export interface DemoAccount {
  role: string;
  name: string;
  email: string;
  password: string;
  color: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: 'Administrateur',
    name: 'Admin Boutique',
    email: 'admin@boutique.tn',
    password: 'admin123',
    color: 'from-violet-500 to-purple-600',
  },
  {
    role: 'Client',
    name: 'Ahmed Ben Ali',
    email: 'client@boutique.tn',
    password: 'client123',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    role: 'Client',
    name: 'Sara Trabelsi',
    email: 'sara@boutique.tn',
    password: 'client123',
    color: 'from-pink-500 to-rose-500',
  },
  {
    role: 'Client',
    name: 'Mohamed Gharbi',
    email: 'mohamed@boutique.tn',
    password: 'client123',
    color: 'from-emerald-500 to-teal-500',
  },
  {
    role: 'Client',
    name: 'Amira Jebali',
    email: 'amira@boutique.tn',
    password: 'client123',
    color: 'from-amber-500 to-orange-500',
  },
];
