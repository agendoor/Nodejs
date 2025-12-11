'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useToast } from '@/contexts/ToastContext';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import { Target, TrendingUp, DollarSign, AlertCircle, CheckCircle } from 'lucide-react';
import { api } from '@/lib/api';

interface MetasData {
  metas: {
    fixos: number;
    variaveis: number;
    extra: number;
    investimentos: number;
  };
  progresso: {
    fixos: number;
    variaveis: number;
    extra: number;
    investimentos: number;
  };
  valores: {
    fixos: number;
    variaveis: number;
    extra: number;
    investimentos: number;
  };
  rendaMensal: number;
  totalGastos: number;
  percentualTotal: number;
}

export default function MetasPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();
  const [metas, setMetas] = useState({
    fixos: 50,
    variaveis: 30,
    extra: 10,
    investimentos: 10
  });
  const [metasData, setMetasData] = useState<MetasData | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      loadMetasProgress();
    }
  }, [user]);

  const loadMetasProgress = async () => {
    try {
      setLoadingData(true);
      const response = await api.insights.getMetasProgress();
      if (response.data) {
        setMetasData(response.data);
        setMetas(response.data.metas);
      }
    } catch (error) {
      console.error('Erro ao carregar metas:', error);
      showToast('Erro ao carregar dados das metas', 'error');
    } finally {
      setLoadingData(false);
    }
  };

  const handleMetaChange = (key: string, value: number) => {
    setMetas(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSaveMetas = async () => {
    const total = Object.values(metas).reduce((sum, val) => sum + val, 0);
    if (Math.abs(total - 100) > 0.01) {
      showToast('A soma das metas deve ser 100%', 'error');
      return;
    }

    setSaving(true);
    try {
      await api.auth.updateProfile({
        metaDistribuicao: metas
      });
      showToast('Metas salvas com sucesso!', 'success');
      setHasChanges(false);
      loadMetasProgress();
    } catch (error) {
      console.error('Erro ao salvar metas:', error);
      showToast('Erro ao salvar metas', 'error');
    } finally {
      setSaving(false);
    }
  };

  const totalMeta = Object.values(metas).reduce((sum, val) => sum + val, 0);

  const getStatusColor = (progresso: number, meta: number) => {
    const percentual = (progresso / meta) * 100;
    if (percentual > 100) return 'bg-red-600';
    if (percentual > 80) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStatusIcon = (progresso: number, meta: number) => {
    const percentual = (progresso / meta) * 100;
    if (percentual > 100) return <AlertCircle size={16} className="text-red-600" />;
    if (percentual > 80) return <AlertCircle size={16} className="text-yellow-500" />;
    return <CheckCircle size={16} className="text-green-500" />;
  };

  const categoryLabels: Record<string, string> = {
    fixos: 'Gastos Fixos',
    variaveis: 'Gastos Variáveis',
    extra: 'Extras/Lazer',
    investimentos: 'Investimentos'
  };

  if (loading || loadingData) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Carregando metas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      
      <main className="flex-1 md:ml-64 p-4 md:p-8 pb-20 md:pb-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Metas Financeiras</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Configure e acompanhe suas metas de gastos</p>
          </div>

          {metasData && metasData.rendaMensal > 0 && (
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-6 mb-6 text-white">
              <div className="flex items-center gap-3 mb-4">
                <DollarSign size={28} />
                <div>
                  <p className="text-sm opacity-90">Renda Mensal</p>
                  <p className="text-2xl font-bold">R$ {metasData.rendaMensal.toFixed(2)}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/20 rounded-lg p-3">
                  <p className="text-sm opacity-90">Total Gasto este Mês</p>
                  <p className="text-xl font-semibold">R$ {metasData.totalGastos.toFixed(2)}</p>
                </div>
                <div className="bg-white/20 rounded-lg p-3">
                  <p className="text-sm opacity-90">% Utilizado</p>
                  <p className="text-xl font-semibold">{metasData.percentualTotal.toFixed(1)}%</p>
                </div>
              </div>
            </div>
          )}

          {(!metasData || metasData.rendaMensal <= 0) && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
                <AlertCircle size={20} />
                <p>Configure sua renda mensal no <a href="/perfil" className="underline font-semibold">Perfil</a> para ver o progresso real das metas.</p>
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Target size={24} className="text-blue-600" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Distribuição de Gastos (%)</h2>
              </div>
              {hasChanges && (
                <button
                  onClick={handleSaveMetas}
                  disabled={saving || Math.abs(totalMeta - 100) > 0.01}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {saving ? 'Salvando...' : 'Salvar Metas'}
                </button>
              )}
            </div>
            
            <div className="space-y-6">
              {Object.entries(metas).map(([key, value]) => (
                <div key={key}>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {categoryLabels[key] || key}
                    </label>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{value}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={value}
                    onChange={(e) => handleMetaChange(key, parseFloat(e.target.value))}
                    className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>
              ))}
            </div>

            <div className={`mt-6 p-4 rounded-lg ${
              Math.abs(totalMeta - 100) < 0.01 ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
            }`}>
              <p className={`text-sm font-medium ${
                Math.abs(totalMeta - 100) < 0.01 ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'
              }`}>
                Total: {totalMeta.toFixed(0)}%
                {Math.abs(totalMeta - 100) < 0.01 ? ' - Configuração válida' : ' - Deve somar 100%'}
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp size={24} className="text-green-600" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Progresso do Mês</h2>
            </div>

            <div className="space-y-6">
              {Object.entries(metas).map(([key, metaValue]) => {
                const progressoValue = metasData?.progresso[key as keyof typeof metasData.progresso] || 0;
                const valorGasto = metasData?.valores[key as keyof typeof metasData.valores] || 0;
                const percentual = metaValue > 0 ? (progressoValue / metaValue) * 100 : 0;
                
                return (
                  <div key={key} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(progressoValue, metaValue)}
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          {categoryLabels[key] || key}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {progressoValue.toFixed(1)}% de {metaValue}%
                        </span>
                        {metasData && metasData.rendaMensal > 0 && (
                          <p className="text-xs text-gray-500 dark:text-gray-500">
                            R$ {valorGasto.toFixed(2)}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full transition-all ${getStatusColor(progressoValue, metaValue)}`}
                        style={{ width: `${Math.min(percentual, 100)}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                      {percentual > 100 
                        ? `Meta excedida em ${(percentual - 100).toFixed(0)}%!` 
                        : percentual > 80 
                        ? `Atenção: ${(100 - percentual).toFixed(0)}% restante`
                        : `${(100 - percentual).toFixed(0)}% disponível da meta`
                      }
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <MobileNav />
    </div>
  );
}
