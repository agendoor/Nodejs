'use client';

import { useState } from 'react';
import { X, DollarSign, Tag, Repeat, Calendar, Bell } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/contexts/ToastContext';

interface AddRecurringModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddRecurringModal({ isOpen, onClose, onSuccess }: AddRecurringModalProps) {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    descrição: '',
    valor: '',
    categoria: 'alimentacao',
    tipo: 'saida',
    frequência: 'mensal',
    diaDoMes: '1',
    diaDaSemana: '1',
    notificarAntes: false,
    diasNotificacao: '1'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const valor = formData.tipo === 'saida' 
        ? -Math.abs(parseFloat(formData.valor))
        : Math.abs(parseFloat(formData.valor));

      await api.recurringTransactions.create({
        descrição: formData.descrição,
        valor,
        categoria: formData.categoria,
        frequência: formData.frequência,
        diaDoMes: formData.frequência === 'mensal' ? parseInt(formData.diaDoMes) : undefined,
        diaDaSemana: formData.frequência === 'semanal' ? parseInt(formData.diaDaSemana) : undefined,
        notificarAntes: formData.notificarAntes,
        diasNotificacao: parseInt(formData.diasNotificacao)
      });

      showToast('Transação recorrente criada com sucesso!', 'success');
      setFormData({
        descrição: '',
        valor: '',
        categoria: 'alimentacao',
        tipo: 'saida',
        frequência: 'mensal',
        diaDoMes: '1',
        diaDaSemana: '1',
        notificarAntes: false,
        diasNotificacao: '1'
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      showToast(err.mêssage || 'Erro ao criar transação recorrente', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Nova Transação Recorrente</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Descrição
            </label>
            <input
              type="text"
              value={formData.descrição}
              onChange={(e) => setFormData({ ...formData, descrição: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Ex: Aluguel, Salário, Mensalidade..."
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <DollarSign size={16} className="inline" /> Valor
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.valor}
                onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="0.00"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tipo
              </label>
              <select
                value={formData.tipo}
                onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="saida">Saída</option>
                <option value="entrada">Entrada</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <Tag size={16} className="inline" /> Categoria
            </label>
            <select
              value={formData.categoria}
              onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="alimentacao">Alimentação</option>
              <option value="transporte">Transporte</option>
              <option value="moradia">Moradia</option>
              <option value="saude">Saúde</option>
              <option value="educacao">Educação</option>
              <option value="lazer">Lazer</option>
              <option value="salario">Salário</option>
              <option value="investimento">Investimento</option>
              <option value="outros">Outros</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <Repeat size={16} className="inline" /> Frequência
            </label>
            <select
              value={formData.frequência}
              onChange={(e) => setFormData({ ...formData, frequência: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="diario">Diária</option>
              <option value="semanal">Semanal</option>
              <option value="mensal">Mensal</option>
              <option value="anual">Anual</option>
            </select>
          </div>

          {formData.frequência === 'mensal' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Calendar size={16} className="inline" /> Dia do Mês
              </label>
              <input
                type="number"
                min="1"
                max="31"
                value={formData.diaDoMes}
                onChange={(e) => setFormData({ ...formData, diaDoMes: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          )}

          {formData.frequência === 'semanal' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Calendar size={16} className="inline" /> Dia da Semana
              </label>
              <select
                value={formData.diaDaSemana}
                onChange={(e) => setFormData({ ...formData, diaDaSemana: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="0">Domingo</option>
                <option value="1">Segunda</option>
                <option value="2">Terça</option>
                <option value="3">Quarta</option>
                <option value="4">Quinta</option>
                <option value="5">Sexta</option>
                <option value="6">Sábado</option>
              </select>
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="notificar"
              checked={formData.notificarAntes}
              onChange={(e) => setFormData({ ...formData, notificarAntes: e.target.checked })}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="notificar" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              <Bell size={16} className="inline" /> Notificar antes da execução
            </label>
          </div>

          {formData.notificarAntes && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Quantos dias antes?
              </label>
              <input
                type="number"
                min="1"
                max="30"
                value={formData.diasNotificacao}
                onChange={(e) => setFormData({ ...formData, diasNotificacao: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
