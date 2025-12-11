'use client';

import { useEffect, useState, Suspense } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import AddTransactionModal from '@/components/AddTransactionModal';
import AdvancedFilters from '@/components/AdvancedFilters';
import ReceiptLightbox from '@/components/ReceiptLightbox';
import { Download, Paperclip } from 'lucide-react';
import { api } from '@/lib/api';
import { exportToCSV, formatTransactionsForExport } from '@/lib/exportData';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

function MovimentosContent() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<{ url: string; description: string } | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (searchParams.get('add') === 'true') {
      setShowAddModal(true);
      router.replace('/movimentos');
    }
  }, [searchParams, router]);

  useEffect(() => {
    if (user) {
      loadTransactions();
    }
  }, [user]);

  const loadTransactions = async () => {
    try {
      const response = await api.transactions.list();
      const data = response.data || [];
      setTransactions(data);
      setFilteredTransactions(data);
    } catch (error) {
      console.error('Erro ao carregar transações:', error);
    }
  };

  const handleFilterChange = (filters: any) => {
    let filtered = [...transactions];

    if (filters.searchText) {
      const search = filters.searchText.toLowerCase();
      filtered = filtered.filter((t: any) => 
        t.texto?.toLowerCase().includes(search) ||
        t.categoria?.toLowerCase().includes(search)
      );
    }

    if (filters.startDate) {
      filtered = filtered.filter((t: any) => 
        new Date(t.data) >= new Date(filters.startDate)
      );
    }

    if (filters.endDate) {
      filtered = filtered.filter((t: any) => 
        new Date(t.data) <= new Date(filters.endDate)
      );
    }

    if (filters.minValue) {
      filtered = filtered.filter((t: any) => 
        Math.abs(t.valor) >= parseFloat(filters.minValue)
      );
    }

    if (filters.maxValue) {
      filtered = filtered.filter((t: any) => 
        Math.abs(t.valor) <= parseFloat(filters.maxValue)
      );
    }

    if (filters.categoria) {
      filtered = filtered.filter((t: any) => t.categoria === filters.categoria);
    }

    if (filters.status) {
      filtered = filtered.filter((t: any) => t.status === filters.status);
    }

    setFilteredTransactions(filtered);
  };

  const handleExport = () => {
    const exportData = formatTransactionsForExport(filteredTransactions);
    const filename = `transacoes_${format(new Date(), 'yyyy-MM-dd')}`;
    exportToCSV(exportData, filename);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja deletar esta transação?')) {
      try {
        await api.transactions.delete(id);
        loadTransactions();
      } catch (error) {
        console.error('Erro ao deletar transação:', error);
        alert('Erro ao deletar transação');
      }
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Carregando...</div>;
  }

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      
      <main className="flex-1 md:ml-64 p-4 md:p-8 pb-20 md:pb-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Movimentações</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {filteredTransactions.length} transaç{filteredTransactions.length === 1 ? 'ão' : 'ões'}
              </p>
            </div>
            <button
              onClick={handleExport}
              disabled={filteredTransactions.length === 0}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download size={20} />
              <span className="hidden md:inline">Exportar CSV</span>
            </button>
          </div>

          <AdvancedFilters onFilterChange={handleFilterChange} />

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
            {filteredTransactions.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-gray-500 dark:text-gray-400 text-lg">Nenhuma movimentação encontrada</p>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="mt-4 text-blue-600 hover:underline"
                >
                  Adicionar primeira transação
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredTransactions.map((transaction: any) => (
                  <div key={transaction.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-medium text-gray-900 dark:text-white capitalize">
                            {transaction.categoria}
                          </h3>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            transaction.status === 'confirmado'
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                          }`}>
                            {transaction.status === 'confirmado' ? '✓ Confirmado' : '⏳ Aguardando'}
                          </span>
                          {transaction.comprovanteUrl && (
                            <button
                              onClick={() => setSelectedReceipt({ 
                                url: transaction.comprovanteUrl, 
                                description: transaction.texto || '' 
                              })}
                              className="flex items-center gap-1 text-xs px-2 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 rounded-full hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                            >
                              <Paperclip size={12} />
                              Ver comprovante
                            </button>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {transaction.texto || 'Sem descrição'}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                          {format(new Date(transaction.data), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                        </p>
                      </div>
                      <div className="text-right flex flex-col items-end gap-2">
                        <span className={`text-lg font-semibold ${
                          transaction.valor > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.valor > 0 ? '+' : ''} R$ {Math.abs(transaction.valor).toFixed(2)}
                        </span>
                        <button
                          onClick={() => handleDelete(transaction.id)}
                          className="text-xs text-red-600 hover:text-red-700 dark:text-red-400"
                        >
                          Deletar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <MobileNav />
      <AddTransactionModal 
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={loadTransactions}
      />
      <ReceiptLightbox
        isOpen={selectedReceipt !== null}
        onClose={() => setSelectedReceipt(null)}
        imageUrl={selectedReceipt?.url || ''}
        description={selectedReceipt?.description}
      />
    </div>
  );
}

export default function MovimentosPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Carregando...</div>}>
      <MovimentosContent />
    </Suspense>
  );
}
