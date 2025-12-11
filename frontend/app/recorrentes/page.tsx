'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useToast } from '@/contexts/ToastContext';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import RecurringTransactionCard from '@/components/RecurringTransactionCard';
import AddRecurringModal from '@/components/AddRecurringModal';
import EmptyState from '@/components/EmptyState';
import { Repeat, Plus } from 'lucide-react';
import { api } from '@/lib/api';

export default function RecorrentesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();
  const [recurring, setRecurring] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      loadRecurring();
    }
  }, [user]);

  const loadRecurring = async () => {
    try {
      setLoadingData(true);
      const response = await api.recurringTransactions.list();
      setRecurring(response.data || []);
    } catch (error) {
      console.error('Erro ao carregar transações recorrentes:', error);
      showToast('Erro ao carregar transações recorrentes', 'error');
    } finally {
      setLoadingData(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await api.recurringTransactions.toggle(id);
      showToast('Status alterado com sucesso!', 'success');
      loadRecurring();
    } catch (error) {
      console.error('Erro ao alternar status:', error);
      showToast('Erro ao alternar status', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta transação recorrente?')) {
      return;
    }

    try {
      await api.recurringTransactions.delete(id);
      showToast('Transação recorrente excluída com sucesso!', 'success');
      loadRecurring();
    } catch (error) {
      console.error('Erro ao excluir:', error);
      showToast('Erro ao excluir transação recorrente', 'error');
    }
  };

  if (loading || loadingData) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Carregando...</p>
        </div>
      </div>
    );
  }

  const activeRecurring = recurring.filter((r: any) => r.ativo);
  const inactiveRecurring = recurring.filter((r: any) => !r.ativo);

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      
      <main className="flex-1 md:ml-64 p-4 md:p-8 pb-20 md:pb-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Transações Recorrentes</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Gerencie suas transações automáticas mensais, semanais ou anuais
            </p>
          </div>

          {recurring.length === 0 ? (
            <EmptyState
              icon={Repeat}
              title="Nenhuma transação recorrente"
              description="Crie transações que se repetem automaticamente: salário, aluguel, contas fixas, etc."
              action={{
                label: 'Criar transação recorrente',
                onClick: () => setShowAddModal(true)
              }}
            />
          ) : (
            <>
              {activeRecurring.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Ativas ({activeRecurring.length})
                  </h2>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {activeRecurring.map((rec: any) => (
                      <RecurringTransactionCard
                        key={rec.id}
                        recurring={rec}
                        onToggle={handleToggle}
                        onDelete={handleDelete}
                      />
                    ))}
                  </div>
                </div>
              )}

              {inactiveRecurring.length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                    Pausadas ({inactiveRecurring.length})
                  </h2>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {inactiveRecurring.map((rec: any) => (
                      <RecurringTransactionCard
                        key={rec.id}
                        recurring={rec}
                        onToggle={handleToggle}
                        onDelete={handleDelete}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">
                  ℹ️ Como funcionam as transações recorrentes?
                </h3>
                <ul className="text-sm text-blue-800 dark:text-blue-400 space-y-1 list-disc list-inside">
                  <li>As transações são criadas automaticamente todo dia às 00:00</li>
                  <li>Você pode pausar/ativar transações a qualquer momento</li>
                  <li>Transações criadas automaticamente aparecem como origem "recorrente"</li>
                  <li>Exclua uma transação recorrente para parar completamente sua execução</li>
                </ul>
              </div>
            </>
          )}
        </div>
      </main>

      <MobileNav />
      <AddRecurringModal 
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={loadRecurring}
      />
    </div>
  );
}
