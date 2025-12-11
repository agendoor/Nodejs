'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Calendar, AlertTriangle, Clock, CheckCircle, Info } from 'lucide-react';

interface RecorrentePendente {
  id: string;
  descricao: string;
  valor: number;
  valorPendente?: number | null;
  diaVencimento: number;
  isVariavel: boolean;
  diasParaVencer: number;
  diasAtraso?: number;
  status: string;
  categoria?: string;
}

interface Alerta {
  tipo: string;
  titulo: string;
  mensagem: string;
  contas?: string[];
}

interface FonteRendaPendente {
  id: string;
  tipo: string;
  nome: string;
  valor: number;
  diaRecebimento: number;
  diasParaReceber?: number;
  diasAtraso?: number;
  status: string;
}

interface ProjecaoData {
  mes: string;
  diaAtual: number;
  diasRestantes: number;
  rendaMensal: number;
  receitasRealizadas: number;
  receitas: {
    realizadas: number;
    pendentes: number;
    total: number;
  };
  despesas: {
    realizadas: number;
    pendentes: number;
    total: number;
  };
  saldoAtual: number;
  saldoEstimado: number;
  recorrentesPendentes: RecorrentePendente[];
  fontesRendaPendentes?: FonteRendaPendente[];
  fontesRendaRecebidas?: FonteRendaPendente[];
  qtdRecorrentesPendentes: number;
  qtdFontesRendaPendentes?: number;
  qtdRecorrentesVariaveis: number;
  alertas: Alerta[];
}

export default function ProjecaoMensalCard() {
  const [projecao, setProjecao] = useState<ProjecaoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(true);

  useEffect(() => {
    loadProjecao();
  }, []);

  const loadProjecao = async () => {
    try {
      setLoading(true);
      const response = await api.insights.getProjecaoMensal();
      if (response.success) {
        setProjecao(response.data);
      }
    } catch (err) {
      console.error('Erro ao carregar projecao:', err);
      setError('Erro ao carregar projecao mensal');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded"></div>
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !projecao) {
    return null;
  }

  const getAlertaIcon = (tipo: string) => {
    switch (tipo) {
      case 'urgente':
        return <AlertTriangle size={16} className="text-red-500" />;
      case 'aviso':
        return <Clock size={16} className="text-yellow-500" />;
      case 'alerta':
        return <AlertTriangle size={16} className="text-orange-500" />;
      default:
        return <Info size={16} className="text-blue-500" />;
    }
  };

  const getAlertaBg = (tipo: string) => {
    switch (tipo) {
      case 'urgente':
        return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
      case 'aviso':
        return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800';
      case 'alerta':
        return 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800';
      default:
        return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar size={20} className="text-purple-600" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Projeção do Mês
          </h2>
        </div>
        <span className="text-sm text-gray-500 dark:text-gray-400 capitalize">
          {projecao.mes}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
          <p className="text-xs text-gray-500 dark:text-gray-400">Recebido</p>
          <p className="text-lg font-bold text-green-600">
            R$ {(projecao.receitas?.realizadas ?? projecao.receitasRealizadas ?? 0).toFixed(2)}
          </p>
        </div>
        <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
          <p className="text-xs text-gray-500 dark:text-gray-400">Contas a Receber</p>
          <p className="text-lg font-bold text-emerald-600">
            R$ {(projecao.receitas?.pendentes ?? 0).toFixed(2)}
          </p>
        </div>
        <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
          <p className="text-xs text-gray-500 dark:text-gray-400">Já gasto</p>
          <p className="text-lg font-bold text-red-600">
            R$ {projecao.despesas.realizadas.toFixed(2)}
          </p>
        </div>
        <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
          <p className="text-xs text-gray-500 dark:text-gray-400">Contas a Vencer</p>
          <p className="text-lg font-bold text-orange-500">
            R$ {projecao.despesas.pendentes.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg mb-4">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Total estimado do mês
          </span>
          <span className="text-xl font-bold text-purple-600">
            R$ {projecao.despesas.total.toFixed(2)}
          </span>
        </div>
        <div className="mt-2 flex justify-between items-center">
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Saldo estimado ao fim do mês
          </span>
          <span className={`text-sm font-semibold ${projecao.saldoEstimado >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            R$ {projecao.saldoEstimado.toFixed(2)}
          </span>
        </div>
      </div>

      {projecao.alertas.length > 0 && (
        <div className="space-y-2 mb-4">
          {projecao.alertas.slice(0, 2).map((alerta, index) => (
            <div 
              key={index} 
              className={`p-3 rounded-lg border ${getAlertaBg(alerta.tipo)}`}
            >
              <div className="flex items-start gap-2">
                {getAlertaIcon(alerta.tipo)}
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                    {alerta.titulo}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {alerta.mensagem}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {projecao.recorrentesPendentes.length > 0 && (
        <div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full text-left text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center justify-between"
          >
            <span>{projecao.qtdRecorrentesPendentes} conta(s) a vencer</span>
            <span>{expanded ? '▲' : '▼'}</span>
          </button>

          {expanded && (
            <div className="mt-3 space-y-2">
              {projecao.recorrentesPendentes.map((rec) => (
                <div 
                  key={rec.id}
                  className={`flex items-center justify-between p-3 rounded-lg text-sm ${
                    rec.status === 'atrasado' 
                      ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800' 
                      : rec.diasParaVencer <= 3
                        ? 'bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800'
                        : 'bg-gray-50 dark:bg-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {rec.status === 'atrasado' ? (
                      <AlertTriangle size={14} className="text-red-500" />
                    ) : rec.diasParaVencer <= 1 ? (
                      <Clock size={14} className="text-orange-500" />
                    ) : rec.diasParaVencer <= 3 ? (
                      <Clock size={14} className="text-yellow-500" />
                    ) : (
                      <Calendar size={14} className="text-gray-400" />
                    )}
                    <div>
                      <span className="text-gray-700 dark:text-gray-300 font-medium">{rec.descricao}</span>
                      {rec.status === 'atrasado' && rec.diasAtraso && (
                        <p className="text-xs text-red-500">Atrasado há {rec.diasAtraso} dia(s)</p>
                      )}
                      {rec.status !== 'atrasado' && rec.diasParaVencer > 0 && (
                        <p className="text-xs text-gray-500">Vence em {rec.diasParaVencer} dia(s)</p>
                      )}
                      {rec.status !== 'atrasado' && rec.diasParaVencer === 0 && (
                        <p className="text-xs text-orange-500">Vence hoje!</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    {rec.isVariavel && !rec.valorPendente ? (
                      <span className="text-xs text-gray-500">Variável</span>
                    ) : (
                      <>
                        <span className={`font-bold ${rec.status === 'atrasado' ? 'text-red-600' : 'text-gray-900 dark:text-white'}`}>
                          R$ {rec.valor.toFixed(2)}
                        </span>
                        {rec.isVariavel && rec.valorPendente && (
                          <p className="text-xs text-orange-500">Aguardando pgto</p>
                        )}
                      </>
                    )}
                    <p className="text-xs text-gray-500">Dia {rec.diaVencimento}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {projecao.qtdRecorrentesVariaveis > 0 && (
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 flex items-center gap-1">
          <Info size={12} />
          {projecao.recorrentesPendentes.filter(r => r.isVariavel && !r.valorPendente).length > 0 
            ? `${projecao.recorrentesPendentes.filter(r => r.isVariavel && !r.valorPendente).length} conta(s) com valor variável não incluída(s) na estimativa`
            : 'Todas as contas variáveis têm valor informado'}
        </p>
      )}
    </div>
  );
}
