'use client';

import { useState } from 'react';
import { X, ArrowRight } from 'lucide-react';

interface TransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  accounts: any[];
}

export default function TransferModal({ isOpen, onClose, onSubmit, accounts }: TransferModalProps) {
  const [deContaId, setDeContaId] = useState('');
  const [paraContaId, setParaContaId] = useState('');
  const [valor, setValor] = useState('');
  const [descricao, setDescricao] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (deContaId && paraContaId && valor) {
      if (deContaId === paraContaId) {
        alert('Selecione contas diferentes para transferência');
        return;
      }
      onSubmit({
        deContaId,
        paraContaId,
        valor: parseFloat(valor),
        descricao
      });
      setDeContaId('');
      setParaContaId('');
      setValor('');
      setDescricao('');
    }
  };

  if (!isOpen) return null;

  const deContaSelecionada = accounts.find(acc => acc.id === deContaId);
  const paraContaSelecionada = accounts.find(acc => acc.id === paraContaId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="fixed inset-0 bg-black/50"
        onClick={onClose}
      />
      
      <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md p-6 z-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Transferir entre Contas
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              De
            </label>
            <select
              value={deContaId}
              onChange={(e) => setDeContaId(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">Selecione a conta de origem</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.nome} (R$ {account.saldo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})
                </option>
              ))}
            </select>
          </div>

          {deContaSelecionada && paraContaSelecionada && (
            <div className="flex justify-center">
              <ArrowRight size={32} className="text-purple-600" />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Para
            </label>
            <select
              value={paraContaId}
              onChange={(e) => setParaContaId(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">Selecione a conta de destino</option>
              {accounts.map((account) => (
                <option 
                  key={account.id} 
                  value={account.id}
                  disabled={account.id === deContaId}
                >
                  {account.nome} (R$ {account.saldo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Valor
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">
                R$
              </span>
              <input
                type="number"
                step="0.01"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0,00"
                required
              />
            </div>
            {deContaSelecionada && parseFloat(valor) > deContaSelecionada.saldo && (
              <p className="mt-1 text-sm text-red-600">
                Saldo insuficiente na conta de origem
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Descrição (opcional)
            </label>
            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Ex: Pagamento de fatura, separação de valores, etc"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={deContaSelecionada && parseFloat(valor) > deContaSelecionada.saldo}
              className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Transferir
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
