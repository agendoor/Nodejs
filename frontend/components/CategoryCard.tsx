'use client';

import { useState } from 'react';
import { Trash2, ChevronDown, ChevronRight, Tag } from 'lucide-react';

interface Subcategory {
  id: string;
  name: string;
  icon?: string;
  keywords?: string[];
}

interface CategoryCardProps {
  category: {
    id: string;
    name?: string;
    nome?: string;
    icon?: string;
    icone?: string;
    color?: string;
    cor?: string;
    isDefault?: boolean;
    subcategories?: Subcategory[];
  };
  onDelete: (id: string) => void;
}

export default function CategoryCard({ category, onDelete }: CategoryCardProps) {
  const [expanded, setExpanded] = useState(false);
  
  const name = category.name || category.nome || 'Categoria';
  const icon = category.icon || category.icone || '📁';
  const color = category.color || category.cor || '#3b82f6';
  const subcategories = category.subcategories || [];
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-200">
      <div 
        className="p-4 cursor-pointer"
        onClick={() => subcategories.length > 0 && setExpanded(!expanded)}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3 flex-1">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-2xl flex-shrink-0"
              style={{ backgroundColor: color + '20' }}
            >
              {icon}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                {name}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                {category.isDefault && (
                  <span className="inline-block px-2 py-0.5 text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded">
                    Padrão
                  </span>
                )}
                {subcategories.length > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded">
                    <Tag size={10} />
                    {subcategories.length} subcategorias
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            {subcategories.length > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setExpanded(!expanded);
                }}
                className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              </button>
            )}
            {!category.isDefault && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(category.id);
                }}
                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                title="Deletar categoria"
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
        </div>
      </div>
      
      {expanded && subcategories.length > 0 && (
        <div className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 p-3">
          <div className="space-y-2">
            {subcategories.map((sub) => (
              <div
                key={sub.id}
                className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700"
              >
                <span className="text-lg">{sub.icon || '📦'}</span>
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {sub.name}
                  </span>
                  {sub.keywords && sub.keywords.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {sub.keywords.slice(0, 3).map((kw, idx) => (
                        <span
                          key={idx}
                          className="inline-block px-1.5 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded"
                        >
                          {kw}
                        </span>
                      ))}
                      {sub.keywords.length > 3 && (
                        <span className="text-xs text-gray-500">
                          +{sub.keywords.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
