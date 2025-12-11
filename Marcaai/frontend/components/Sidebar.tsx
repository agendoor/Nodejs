'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  ArrowLeftRight, 
  Target, 
  User,
  LogOut,
  Folder,
  Wallet,
  BarChart3,
  Repeat,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const menuGroups = [
  {
    label: 'Principal',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard', badge: null },
      { icon: ArrowLeftRight, label: 'Movimentos', href: '/movimentos', badge: null },
      { icon: Repeat, label: 'Recorrentes', href: '/recorrentes', badge: null },
    ]
  },
  {
    label: 'Gestão',
    items: [
      { icon: Wallet, label: 'Contas', href: '/contas', badge: null },
      { icon: Folder, label: 'Categorias', href: '/categorias', badge: null },
      { icon: Target, label: 'Metas', href: '/metas', badge: null },
    ]
  },
  {
    label: 'Análises',
    items: [
      { icon: BarChart3, label: 'Relatórios', href: '/relatorios', badge: null },
    ]
  },
  {
    label: 'Configurações',
    items: [
      { icon: User, label: 'Perfil', href: '/perfil', badge: null },
    ]
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <aside className="hidden md:flex md:flex-col w-72 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800 h-screen fixed left-0 top-0 shadow-2xl">
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <span className="text-white font-bold text-lg">M</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Marca<span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">AI</span>
            </h1>
            <p className="text-xs text-slate-400 font-medium">Controle Financeiro</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-6 overflow-y-auto custom-scrollbar">
        {menuGroups.map((group) => (
          <div key={group.label}>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-3">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group ${
                      isActive
                        ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/10 text-emerald-400 shadow-lg shadow-emerald-500/5 border border-emerald-500/20'
                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg transition-all duration-200 ${
                        isActive 
                          ? 'bg-emerald-500/20' 
                          : 'bg-slate-800 group-hover:bg-slate-700'
                      }`}>
                        <Icon size={18} className={isActive ? 'text-emerald-400' : ''} />
                      </div>
                      <span className="font-medium text-sm">{item.label}</span>
                    </div>
                    {isActive && (
                      <ChevronRight size={16} className="text-emerald-400" />
                    )}
                    {item.badge && (
                      <span className="px-2 py-0.5 text-xs font-semibold bg-emerald-500 text-white rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-700/50 space-y-2">
        <button
          onClick={() => logout()}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 w-full transition-all duration-200 group"
        >
          <div className="p-2 rounded-lg bg-slate-800 group-hover:bg-red-500/20 transition-all duration-200">
            <LogOut size={18} />
          </div>
          <span className="font-medium text-sm">Sair da conta</span>
        </button>
      </div>
    </aside>
  );
}
