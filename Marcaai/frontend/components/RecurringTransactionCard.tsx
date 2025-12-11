'use client';

import { Calendar, Repeat, DollarSign, Tag, Power, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface RecurringTransactionCardProps {
  recurring: {
    id: string;
    descrição: string;
    valor: number;
    categoria: string;
    frequência: 'diario' | 'semanal' | 'mensal' | 'anual';
    proximaExecucao: string;
    ultimaExecucao?: string;
    ativo: boolean;
  };
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function RecurringTransactionCard({ recurring, onToggle, onDelete }: RecurringTransactionCardProps) {
  const getFrequênciaLabel = (freq: string) => {
    const labels: Record<string, string> = {
      diario: 'Diária',
      semanal: 'Semanal',
      mensal: 'Mensal',
      anual: 'Anual'
    };
    return labels[freq] || freq;
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
    } catch {
      return 'Data inválida';
    }
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border ${
      recurring.ativo 
        ? 'border-gray-200 dark:border-gray-700' 
        : 'border-gray-300 dark:border-gray-600 opacity-60'
    } p-6 hover:shadow-lg transition-all duration-200`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            {recurring.descrição}
          </h3>
          <div className="flex flex-wrap gap-2">
            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
              recurring.valor > 0 
                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
            }`}>
              <DollarSign size={12} />
              R$ {Math.abs(recurring.valor).toFixed(2)}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
              <Repeat size={12} />
              {getFrequênciaLabel(recurring.frequência)}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
              <Tag size={12} />
              {recurring.categoria}
            </span>
          </div>
        </div>
        
        <div className="flex gap-2 ml-4">
          <button
            onClick={() => onToggle(recurring.id)}
            className={`p-2 rounded-lg transition-colors ${
              recurring.ativo
                ? 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400'
            }`}
            title={recurring.ativo ? 'Desativar' : 'Ativar'}
          >
            <Power size={18} />
          </button>
          <button
            onClick={() => onDelete(recurring.id)}
            className="p-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors dark:bg-red-900/30 dark:text-red-400"
            title="Excluir"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
          <Calendar size={16} />
          <div>
            <span className="font-medium">Próxima execução:</span>
            <br />
            <span className="text-gray-900 dark:text-white">{formatDate(recurring.proximaExecucao)}</span>
          </div>
        </div>
        
        {recurring.ultimaExecucao && (
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <Calendar size={16} />
            <div>
              <span className="font-medium">Última execução:</span>
              <br />
              <span className="text-gray-900 dark:text-white">{formatDate(recurring.ultimaExecucao)}</span>
            </div>
          </div>
        )}
      </div>

      {!recurring.ativo && (
        <div className="mt-4 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg text-center text-sm text-yellow-800 dark:text-yellow-400">
          ⏸️ Esta transação está pausada e não será executada automaticamente
        </div>
      )}
    </div>
  );
}
