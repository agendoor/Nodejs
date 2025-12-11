import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface DashboardCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  color: string;
  trend?: {
    value: number;
    isPositive: boolean;
    label?: string;
  };
  subtitle?: string;
}

const gradientMap: Record<string, string> = {
  'bg-blue-600': 'from-blue-500 to-blue-600',
  'bg-green-600': 'from-emerald-500 to-emerald-600',
  'bg-red-600': 'from-rose-500 to-rose-600',
  'bg-yellow-600': 'from-amber-500 to-amber-600',
  'bg-purple-600': 'from-purple-500 to-purple-600',
};

const shadowMap: Record<string, string> = {
  'bg-blue-600': 'shadow-blue-500/25',
  'bg-green-600': 'shadow-emerald-500/25',
  'bg-red-600': 'shadow-rose-500/25',
  'bg-yellow-600': 'shadow-amber-500/25',
  'bg-purple-600': 'shadow-purple-500/25',
};

const bgLightMap: Record<string, string> = {
  'bg-blue-600': 'bg-blue-50 dark:bg-blue-500/10',
  'bg-green-600': 'bg-emerald-50 dark:bg-emerald-500/10',
  'bg-red-600': 'bg-rose-50 dark:bg-rose-500/10',
  'bg-yellow-600': 'bg-amber-50 dark:bg-amber-500/10',
  'bg-purple-600': 'bg-purple-50 dark:bg-purple-500/10',
};

export default function DashboardCard({ title, value, icon: Icon, color, trend, subtitle }: DashboardCardProps) {
  const gradient = gradientMap[color] || 'from-gray-500 to-gray-600';
  const shadow = shadowMap[color] || 'shadow-gray-500/25';
  const bgLight = bgLightMap[color] || 'bg-gray-50 dark:bg-gray-500/10';

  return (
    <div className="relative bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6 hover:shadow-xl transition-all duration-300 group overflow-hidden">
      <div className={`absolute top-0 right-0 w-32 h-32 ${bgLight} rounded-full -translate-y-1/2 translate-x-1/2 opacity-50 group-hover:opacity-70 transition-opacity`} />
      
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-slate-400 mb-1">{title}</p>
            {subtitle && (
              <p className="text-xs text-gray-400 dark:text-slate-500">{subtitle}</p>
            )}
          </div>
          <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient} shadow-lg ${shadow} group-hover:scale-110 transition-transform duration-300`}>
            <Icon size={22} className="text-white" />
          </div>
        </div>
        
        <div className="flex items-end justify-between">
          <div>
            <p className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
              {value}
            </p>
            {trend && (
              <div className={`flex items-center gap-1.5 mt-2 ${
                trend.isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}>
                {trend.value === 0 ? (
                  <Minus size={14} className="text-gray-400" />
                ) : trend.isPositive ? (
                  <TrendingUp size={14} />
                ) : (
                  <TrendingDown size={14} />
                )}
                <span className="text-sm font-semibold">
                  {trend.value > 0 ? '+' : ''}{trend.value.toFixed(1)}%
                </span>
                {trend.label && (
                  <span className="text-xs text-gray-400 dark:text-slate-500 ml-1">
                    {trend.label}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
