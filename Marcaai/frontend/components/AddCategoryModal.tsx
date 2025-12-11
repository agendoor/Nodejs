'use client';

import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';

interface AddCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  parentCategories?: { id: string; name: string; icon?: string }[];
}

const availableIcons = ['📁', '🍔', '🚗', '🎮', '⚕️', '📚', '🏠', '💰', '📈', '🛒', '✈️', '🎬', '👕', '⚡', '🎨', '🐾', '👶', '💳', '📦'];
const availableColors = [
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
  '#06b6d4',
  '#f97316',
];

export default function AddCategoryModal({ isOpen, onClose, onSubmit, parentCategories = [] }: AddCategoryModalProps) {
  const [mode, setMode] = useState<'category' | 'subcategory'>('category');
  const [nome, setNome] = useState('');
  const [icone, setIcone] = useState('📁');
  const [cor, setCor] = useState('#3b82f6');
  const [parentCategoryId, setParentCategoryId] = useState('');
  const [keywords, setKeywords] = useState<string[]>([]);
  const [newKeyword, setNewKeyword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nome.trim()) {
      const data: any = {
        name: nome,
        icon: icone,
        color: cor,
      };
      
      if (mode === 'subcategory' && parentCategoryId) {
        data.parentCategoryId = parentCategoryId;
        data.keywords = keywords;
      }
      
      onSubmit(data);
      resetForm();
    }
  };

  const resetForm = () => {
    setNome('');
    setIcone('📁');
    setCor('#3b82f6');
    setParentCategoryId('');
    setKeywords([]);
    setNewKeyword('');
    setMode('category');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const addKeyword = () => {
    if (newKeyword.trim() && !keywords.includes(newKeyword.trim().toLowerCase())) {
      setKeywords([...keywords, newKeyword.trim().toLowerCase()]);
      setNewKeyword('');
    }
  };

  const removeKeyword = (kw: string) => {
    setKeywords(keywords.filter(k => k !== kw));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="fixed inset-0 bg-black/50"
        onClick={handleClose}
      />
      
      <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6 z-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {mode === 'category' ? 'Nova Categoria' : 'Nova Subcategoria'}
          </h2>
          <button
            onClick={handleClose}
            className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            type="button"
            onClick={() => setMode('category')}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
              mode === 'category'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            Categoria
          </button>
          <button
            type="button"
            onClick={() => setMode('subcategory')}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
              mode === 'subcategory'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            Subcategoria
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === 'subcategory' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Categoria Pai
              </label>
              <select
                value={parentCategoryId}
                onChange={(e) => setParentCategoryId(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required={mode === 'subcategory'}
              >
                <option value="">Selecione uma categoria</option>
                {parentCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.icon} {cat.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nome {mode === 'subcategory' ? 'da Subcategoria' : 'da Categoria'}
            </label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={mode === 'subcategory' ? 'Ex: Netflix, Spotify...' : 'Ex: Lazer, Supermercado...'}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Ícone
            </label>
            <div className="grid grid-cols-6 gap-2">
              {availableIcons.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setIcone(icon)}
                  className={`p-2 text-xl rounded-lg border-2 transition-all ${
                    icone === icon
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-600 hover:border-blue-300'
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          {mode === 'category' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Cor
              </label>
              <div className="grid grid-cols-4 gap-2">
                {availableColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setCor(color)}
                    className={`h-10 rounded-lg border-2 transition-all ${
                      cor === color
                        ? 'border-gray-900 dark:border-white scale-95'
                        : 'border-gray-200 dark:border-gray-600 hover:scale-95'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          )}

          {mode === 'subcategory' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Palavras-chave (para detecção automática)
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addKeyword())}
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: netflix, streaming..."
                />
                <button
                  type="button"
                  onClick={addKeyword}
                  className="px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  <Plus size={18} />
                </button>
              </div>
              {keywords.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {keywords.map((kw) => (
                    <span
                      key={kw}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-sm"
                    >
                      {kw}
                      <button
                        type="button"
                        onClick={() => removeKeyword(kw)}
                        className="hover:text-red-500"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Essas palavras serão usadas para detectar automaticamente a categoria nas mensagens do WhatsApp.
              </p>
            </div>
          )}

          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Preview:
            </p>
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                style={{ backgroundColor: (mode === 'category' ? cor : '#3b82f6') + '20' }}
              >
                {icone}
              </div>
              <span className="font-semibold text-gray-900 dark:text-white">
                {nome || (mode === 'subcategory' ? 'Nome da subcategoria' : 'Nome da categoria')}
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {mode === 'subcategory' ? 'Criar Subcategoria' : 'Criar Categoria'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
