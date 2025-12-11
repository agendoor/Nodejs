'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import DashboardCard from '@/components/DashboardCard';
import AddTransactionModal from '@/components/AddTransactionModal';
import InsightsCard, { Insight } from '@/components/InsightsCard';
import EmptyState from '@/components/EmptyState';
import PushNotificationPrompt from '@/components/PushNotificationPrompt';
import CategoryBreakdown from '@/components/CategoryBreakdown';
import ProjecaoMensalCard from '@/components/ProjecaoMensalCard';
import { TrendLineChart } from '@/components/Charts';
import { DollarSign, TrendingUp, TrendingDown, Target, AlertCircle, FileText, Calendar, ArrowRight, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { format, subDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useToast } from '@/contexts/ToastContext';
import { getNotificationPermission } from '@/lib/pushNotifications';

const formatCurrency = (value: number) => {
  return value.toLocaleString('pt-BR', { 
    style: 'currency', 
    currency: 'BRL',
    minimumFractionDigits: 2 
  });
};

export default function Dashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();
  const [transactions, setTransactions] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPushPrompt, setShowPushPrompt] = useState(false);
  const [stats, setStats] = useState({
    saldo: 0,
    entradas: 0,
    saidas: 0,
    meta: 75
  });
  const [previousStats, setPreviousStats] = useState({
    saldo: 0,
    entradas: 0,
    saidas: 0
  });
  const [chartData, setChartData] = useState<{
    trend: { date: string; entradas: number; saidas: number }[];
  }>({
    trend: []
  });
  const [insights, setInsights] = useState<Insight[]>([]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      loadTransactions();
      loadInsights();
      
      const dismissed = localStorage.getItem('push-notification-dismissed');
      const permission = getNotificationPermission();
      if (!dismissed && permission !== 'granted' && permission !== 'denied') {
        setTimeout(() => setShowPushPrompt(true), 3000);
      }
    }
  }, [user]);

  const loadTransactions = async () => {
    try {
      const response = await api.transactions.list();
      const transactionsData = response.data || [];
      setTransactions(transactionsData);
      calculateStats(transactionsData);
      prepareChartData(transactionsData);
      
      if (transactionsData.length > 0) {
        showToast(`${transactionsData.length} transações carregadas com sucesso!`, 'success');
      }
    } catch (error) {
      console.error('Erro ao carregar transações:', error);
      showToast('Erro ao carregar transações. Tente novamente.', 'error');
    }
  };

  const loadInsights = async () => {
    try {
      const insightsData = await api.insights.get();
      setInsights(insightsData || []);
    } catch (error) {
      console.error('Erro ao carregar insights:', error);
      setInsights([]);
    }
  };

  const calculateStats = (transactions: any[]) => {
    const entradas = transactions
      .filter((t: any) => t.valor > 0)
      .reduce((sum: number, t: any) => sum + t.valor, 0);
    
    const saidas = transactions
      .filter((t: any) => t.valor < 0)
      .reduce((sum: number, t: any) => sum + Math.abs(t.valor), 0);

    setPreviousStats({
      saldo: stats.saldo || entradas - saidas,
      entradas: stats.entradas || entradas * 0.9,
      saidas: stats.saidas || saidas * 0.85
    });

    setStats({
      saldo: entradas - saidas,
      entradas,
      saidas,
      meta: entradas > 0 ? Math.min((saidas / entradas) * 100, 100) : 0
    });
  };

  const prepareChartData = (transactions: any[]) => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateStr = format(date, 'dd/MM');
      
      const dayTransactions = transactions.filter((t: any) => {
        const tDate = new Date(t.data);
        return format(tDate, 'dd/MM') === dateStr;
      });

      const entradas = dayTransactions
        .filter((t: any) => t.valor > 0)
        .reduce((sum: number, t: any) => sum + t.valor, 0);

      const saidas = dayTransactions
        .filter((t: any) => t.valor < 0)
        .reduce((sum: number, t: any) => sum + Math.abs(t.valor), 0);

      last7Days.push({ date: dateStr, entradas, saidas });
    }

    setChartData({ trend: last7Days });
  };

  const calculateTrend = (current: number, previous: number) => {
    if (previous === 0) return { value: 0, isPositive: true };
    const change = ((current - previous) / previous) * 100;
    return { value: change, isPositive: change >= 0 };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-slate-900">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 dark:text-slate-400">Carregando...</p>
        </div>
      </div>
    );
  }

  const metaStatus = stats.meta > 80 ? 'danger' : stats.meta > 60 ? 'warning' : 'success';
  const currentMonth = format(new Date(), "MMMM 'de' yyyy", { locale: ptBR });

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-slate-900">
      <Sidebar />
      
      <main className="flex-1 md:ml-72 p-4 md:p-8 pb-24 md:pb-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400 mb-2">
              <Calendar size={14} />
              <span className="capitalize">{currentMonth}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
              Dashboard
            </h1>
          </div>

          {metaStatus === 'danger' && (
            <div className="mb-6 bg-gradient-to-r from-rose-50 to-red-50 dark:from-rose-500/10 dark:to-red-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 px-4 py-3 rounded-xl flex items-center gap-3">
              <AlertCircle size={18} />
              <p className="text-sm font-medium">Você já gastou {stats.meta.toFixed(0)}% da sua renda.</p>
            </div>
          )}

          {metaStatus === 'warning' && (
            <div className="mb-6 bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-500/10 dark:to-yellow-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 px-4 py-3 rounded-xl flex items-center gap-3">
              <AlertCircle size={18} />
              <p className="text-sm font-medium">Você está próximo do limite ({stats.meta.toFixed(0)}%).</p>
            </div>
          )}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
            <DashboardCard
              title="Saldo"
              value={formatCurrency(stats.saldo)}
              icon={DollarSign}
              color={stats.saldo >= 0 ? "bg-blue-600" : "bg-red-600"}
              trend={calculateTrend(stats.saldo, previousStats.saldo)}
            />
            <DashboardCard
              title="Entradas"
              value={formatCurrency(stats.entradas)}
              icon={TrendingUp}
              color="bg-green-600"
            />
            <DashboardCard
              title="Saídas"
              value={formatCurrency(stats.saidas)}
              icon={TrendingDown}
              color="bg-red-600"
            />
            <DashboardCard
              title="% Gasto"
              value={`${stats.meta.toFixed(0)}%`}
              icon={Target}
              color={metaStatus === 'danger' ? 'bg-red-600' : metaStatus === 'warning' ? 'bg-yellow-600' : 'bg-green-600'}
            />
          </div>

          <div className="mb-6">
            <ProjecaoMensalCard />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <CategoryBreakdown 
              transactions={transactions} 
              totalSaidas={stats.saidas} 
            />

            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Evolução (7 dias)</h2>
              {chartData.trend.some(d => d.entradas > 0 || d.saidas > 0) ? (
                <TrendLineChart data={chartData.trend} />
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-gray-400 dark:text-slate-500">
                  <TrendingUp size={48} className="mb-3 opacity-50" />
                  <p>Sem dados para exibir</p>
                </div>
              )}
            </div>
          </div>

          {insights.length > 0 && (
            <div className="mb-6">
              <InsightsCard insights={insights} />
            </div>
          )}

          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Últimas Transações</h2>
              <button 
                onClick={() => router.push('/movimentos')}
                className="text-sm text-emerald-600 dark:text-emerald-400 font-medium hover:text-emerald-700 dark:hover:text-emerald-300 flex items-center gap-1 transition-colors"
              >
                Ver todas
                <ArrowRight size={14} />
              </button>
            </div>
            {transactions.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="Nenhuma transação"
                description="Você ainda não registrou transações."
              />
            ) : (
              <div className="space-y-2">
                {transactions.slice(0, 5).map((transaction: any) => (
                  <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700/50 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        transaction.valor > 0 
                          ? 'bg-gradient-to-br from-emerald-400 to-green-500' 
                          : 'bg-gradient-to-br from-rose-400 to-red-500'
                      }`}>
                        {transaction.valor > 0 ? (
                          <TrendingUp className="text-white" size={14} />
                        ) : (
                          <TrendingDown className="text-white" size={14} />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white text-sm">{transaction.categoria}</p>
                        <p className="text-xs text-gray-500 dark:text-slate-400 truncate max-w-[150px]">{transaction.texto || 'Sem descrição'}</p>
                      </div>
                    </div>
                    <span className={`font-bold text-sm ${transaction.valor > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {transaction.valor > 0 ? '+' : '-'} {formatCurrency(Math.abs(transaction.valor))}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <MobileNav />

      <button
        onClick={() => setShowAddModal(true)}
        className="fixed right-4 bottom-20 md:bottom-8 z-50 w-14 h-14 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full shadow-lg shadow-emerald-500/30 flex items-center justify-center text-white hover:scale-110 transition-transform"
      >
        <Plus size={24} />
      </button>

      {showAddModal && (
        <AddTransactionModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          onSuccess={loadTransactions}
        />
      )}

      {showPushPrompt && (
        <PushNotificationPrompt onClose={() => setShowPushPrompt(false)} />
      )}
    </div>
  );
}
