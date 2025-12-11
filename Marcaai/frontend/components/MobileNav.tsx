'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, ArrowLeftRight, Repeat, User, Plus } from 'lucide-react';

const navItems = [
  { icon: LayoutDashboard, label: 'Home', href: '/dashboard' },
  { icon: ArrowLeftRight, label: 'Movimentos', href: '/movimentos' },
  { icon: null, label: '', href: '' },
  { icon: Repeat, label: 'Recorrentes', href: '/recorrentes' },
  { icon: User, label: 'Perfil', href: '/perfil' },
];

export default function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();

  const handleAddTransaction = () => {
    router.push('/movimentos?add=true');
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-t border-gray-200 dark:border-slate-700 z-50 safe-area-bottom">
      <div className="flex justify-around items-center h-16 px-2">
        {navItems.map((item, index) => {
          if (index === 2) {
            return (
              <button
                key="add-button"
                onClick={handleAddTransaction}
                className="flex items-center justify-center -mt-6"
              >
                <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/30 active:scale-95 transition-transform">
                  <Plus size={28} className="text-white" strokeWidth={2.5} />
                </div>
              </button>
            );
          }

          const Icon = item.icon!;
          const isActive = pathname === item.href;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 h-full gap-1 transition-all duration-200 ${
                isActive 
                  ? 'text-emerald-600 dark:text-emerald-400' 
                  : 'text-gray-400 dark:text-slate-500 active:text-gray-600'
              }`}
            >
              <div className={`p-1.5 rounded-xl transition-all duration-200 ${
                isActive 
                  ? 'bg-emerald-100 dark:bg-emerald-500/20 scale-110' 
                  : ''
              }`}>
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className={`text-[10px] font-medium ${isActive ? 'font-semibold' : ''}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
