'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, TrendingDown } from 'lucide-react';

interface SubCategory {
  name: string;
  value: number;
  count: number;
}

interface Category {
  name: string;
  value: number;
  percentage: number;
  subcategories: SubCategory[];
  color: string;
}

interface CategoryBreakdownProps {
  transactions: any[];
  totalSaidas: number;
}

const categoryColors: Record<string, string> = {
  'alimentacao': 'bg-orange-500',
  'transporte': 'bg-blue-500',
  'veiculo': 'bg-indigo-500',
  'moradia': 'bg-purple-500',
  'saude': 'bg-red-500',
  'educacao': 'bg-green-500',
  'lazer': 'bg-pink-500',
  'compras': 'bg-yellow-500',
  'servicos': 'bg-teal-500',
  'outros': 'bg-gray-500',
};

const formatCurrency = (value: number) => {
  return value.toLocaleString('pt-BR', { 
    style: 'currency', 
    currency: 'BRL',
    minimumFractionDigits: 2 
  });
};

export default function CategoryBreakdown({ transactions, totalSaidas }: CategoryBreakdownProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const processCategories = (): Category[] => {
    const categoryMap: Record<string, { 
      total: number; 
      subcategories: Record<string, { value: number; count: number }> 
    }> = {};

    transactions
      .filter((t: any) => t.valor < 0)
      .forEach((t: any) => {
        const categoria = (t.categoria || 'outros').toLowerCase();
        const subcategoria = t.subcategoria || t.texto || 'Sem descrição';

        if (!categoryMap[categoria]) {
          categoryMap[categoria] = { total: 0, subcategories: {} };
        }

        categoryMap[categoria].total += Math.abs(t.valor);

        if (!categoryMap[categoria].subcategories[subcategoria]) {
          categoryMap[categoria].subcategories[subcategoria] = { value: 0, count: 0 };
        }
        categoryMap[categoria].subcategories[subcategoria].value += Math.abs(t.valor);
        categoryMap[categoria].subcategories[subcategoria].count += 1;
      });

    return Object.entries(categoryMap)
      .map(([name, data]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value: data.total,
        percentage: totalSaidas > 0 ? (data.total / totalSaidas) * 100 : 0,
        color: categoryColors[name] || 'bg-gray-500',
        subcategories: Object.entries(data.subcategories)
          .map(([subName, subData]) => ({
            name: subName,
            value: subData.value,
            count: subData.count,
          }))
          .sort((a, b) => b.value - a.value),
      }))
      .sort((a, b) => b.value - a.value);
  };

  const categories = processCategories();

  const toggleCategory = (categoryName: string) => {
    setExpandedCategories((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(categoryName)) {
        newSet.delete(categoryName);
      } else {
        newSet.add(categoryName);
      }
      return newSet;
    });
  };

  if (categories.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
          Gastos por Categoria
        </h2>
        <div className="flex flex-col items-center justify-center py-12 text-gray-400 dark:text-slate-500">
          <TrendingDown size={48} className="mb-3 opacity-50" />
          <p>Sem gastos registrados</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Gastos por Categoria
          </h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Clique para ver detalhes
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500 dark:text-slate-400">Total</p>
          <p className="text-xl font-bold text-rose-600 dark:text-rose-400">
            {formatCurrency(totalSaidas)}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {categories.map((category) => {
          const isExpanded = expandedCategories.has(category.name);

          return (
            <div key={category.name} className="overflow-hidden">
              <button
                onClick={() => toggleCategory(category.name)}
                className="w-full flex items-center gap-4 p-4 bg-gray-50 dark:bg-slate-700/50 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors text-left"
              >
                <div className={`w-3 h-3 rounded-full ${category.color}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-gray-900 dark:text-white truncate">
                      {category.name}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-gray-600 dark:text-slate-300">
                        {category.percentage.toFixed(1)}%
                      </span>
                      <span className="font-bold text-rose-600 dark:text-rose-400">
                        {formatCurrency(category.value)}
                      </span>
                      {isExpanded ? (
                        <ChevronDown size={18} className="text-gray-400" />
                      ) : (
                        <ChevronRight size={18} className="text-gray-400" />
                      )}
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-slate-600 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full ${category.color} transition-all duration-300`}
                      style={{ width: `${category.percentage}%` }}
                    />
                  </div>
                </div>
              </button>

              {isExpanded && category.subcategories.length > 0 && (
                <div className="ml-7 mt-2 space-y-2 animate-in slide-in-from-top-2 duration-200">
                  {category.subcategories.map((sub, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-100 dark:bg-slate-600/50 rounded-lg border-l-4 border-gray-300 dark:border-slate-500"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="text-sm text-gray-700 dark:text-slate-300 truncate">
                          {sub.name}
                        </span>
                        <span className="text-xs text-gray-400 dark:text-slate-500 whitespace-nowrap">
                          ({sub.count}x)
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-gray-600 dark:text-slate-300 ml-4">
                        {formatCurrency(sub.value)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
