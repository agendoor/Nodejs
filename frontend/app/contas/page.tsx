'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import AccountCard from '@/components/AccountCard';
import AddAccountModal from '@/components/AddAccountModal';
import TransferModal from '@/components/TransferModal';
import { Wallet, Plus, ArrowRightLeft } from 'lucide-react';
import { api } from '@/lib/api';

export default function ContasPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [accounts, setAccounts] = useState<any[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      loadAccounts();
    }
  }, [user]);

  const loadAccounts = async () => {
    try {
      setIsLoading(true);
      const response = await api.accounts.list();
      setAccounts(response.data || []);
    } catch (error) {
      console.error('Erro ao carregar contas:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async (data: any) => {
    try {
      await api.accounts.create(data);
      await loadAccounts();
      setIsAddModalOpen(false);
    } catch (error) {
      console.error('Erro ao criar conta:', error);
      alert('Erro ao criar conta');
    }
  };

  const handleTransfer = async (data: any) => {
    try {
      await api.accounts.transfer(data);
      await loadAccounts();
      setIsTransferModalOpen(false);
    } catch (error) {
      console.error('Erro ao transferir:', error);
      alert('Erro ao realizar transferência');
    }
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + (acc.saldo || 0), 0);

  if (loading || isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Carregando...</div>;
  }

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      
      <main className="flex-1 md:ml-64 p-4 md:p-8 pb-20 md:pb-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Contas</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Gerencie suas contas bancárias
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setIsTransferModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <ArrowRightLeft size={20} />
                  <span className="hidden md:inline">Transferir</span>
                </button>
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus size={20} />
                  <span className="hidden md:inline">Nova Conta</span>
                </button>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 mb-8 text-white">
            <div className="flex items-center gap-2 mb-2">
              <Wallet size={24} />
              <span className="text-sm font-medium opacity-90">Saldo Total</span>
            </div>
            <p className="text-4xl font-bold">
              R$ {totalBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-sm opacity-90 mt-2">
              {accounts.length} {accounts.length === 1 ? 'conta' : 'contas'}
            </p>
          </div>

          {accounts.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-12 text-center">
              <Wallet size={48} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Nenhuma conta cadastrada
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Crie sua primeira conta para começar a gerenciar suas finanças
              </p>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus size={20} />
                Criar Conta
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {accounts.map((account) => (
                <AccountCard key={account.id} account={account} />
              ))}
            </div>
          )}
        </div>
      </main>

      <MobileNav />
      
      <AddAccountModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleCreate}
      />
      
      <TransferModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        onSubmit={handleTransfer}
        accounts={accounts}
      />
    </div>
  );
}
