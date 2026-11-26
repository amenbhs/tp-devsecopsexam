import { Shield, User } from 'lucide-react';
import { DEMO_ACCOUNTS } from '../data/demoAccounts';

interface DemoAccountsPanelProps {
  onSelect: (email: string, password: string) => void;
}

export default function DemoAccountsPanel({ onSelect }: DemoAccountsPanelProps) {
  return (
    <div className="mt-8">
      <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
        Comptes de démonstration
      </p>
      <div className="space-y-2">
        {DEMO_ACCOUNTS.map((account) => (
          <button
            key={account.email}
            type="button"
            onClick={() => onSelect(account.email, account.password)}
            className="group flex w-full items-center gap-3 rounded-xl border border-slate-200/80 bg-white/80 p-3 text-left transition hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-100"
          >
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${account.color} text-white shadow-sm`}>
              {account.role === 'Administrateur' ? (
                <Shield className="h-5 w-5" />
              ) : (
                <User className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-semibold text-slate-800">{account.name}</span>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                  account.role === 'Administrateur'
                    ? 'bg-violet-100 text-violet-700'
                    : 'bg-slate-100 text-slate-600'
                }`}>
                  {account.role}
                </span>
              </div>
              <p className="truncate text-xs text-slate-500">{account.email}</p>
            </div>
            <span className="shrink-0 text-xs font-medium text-indigo-500 opacity-0 transition group-hover:opacity-100">
              Utiliser →
            </span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-[11px] text-slate-400">
        Mot de passe client : <code className="rounded bg-slate-100 px-1">client123</code> · Admin : <code className="rounded bg-slate-100 px-1">admin123</code>
      </p>
    </div>
  );
}
