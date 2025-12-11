'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import Sidebar from '@/components/Sidebar'
import MobileNav from '@/components/MobileNav'
import EmptyState from '@/components/EmptyState'
import { BarChart3, TrendingUp, PieChart, Download, Calendar } from 'lucide-react'
import { BarChart, Bar, LineChart, Line, PieChart as RechartsPie, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { useToast } from '@/contexts/ToastContext'
import { exportCategoriesToPDF } from '@/lib/pdfExport'
import { api } from '@/lib/api'
import { format, subDays, startOfMonth, endOfMonth, startOfWeek, endOfWeek, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export default function RelatoriosPage() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const { showToast } = useToast()
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('mês')
  const [transactions, setTransactions] = useState<any[]>([])
  const [summary, setSummary] = useState({ receitas: 0, despesas: 0, saldo: 0 })
  const [chartData, setChartData] = useState<any>({
    monthlyExpenses: [],
    categoryDistribution: [],
    cashFlow: []
  })

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user) {
      loadReports()
    }
  }, [user, period])

  const loadReports = async () => {
    try {
      setLoading(true)
      
      const response = await api.transactions.list()
      const transactionsData = response.data || []
      setTransactions(transactionsData)
      
      if (transactionsData.length === 0) {
        setChartData({
          monthlyExpenses: [],
          categoryDistribution: [],
          cashFlow: []
        })
        setSummary({ receitas: 0, despesas: 0, saldo: 0 })
        return
      }

      const totalReceitas = transactionsData
        .filter((t: any) => t.valor > 0)
        .reduce((sum: number, t: any) => sum + t.valor, 0)
      
      const totalDespesas = transactionsData
        .filter((t: any) => t.valor < 0)
        .reduce((sum: number, t: any) => sum + Math.abs(t.valor), 0)

      setSummary({
        receitas: totalReceitas,
        despesas: totalDespesas,
        saldo: totalReceitas - totalDespesas
      })

      const categoryMap: any = {}
      const colors = ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ef4444', '#ec4899']
      
      transactionsData
        .filter((t: any) => t.valor < 0)
        .forEach((t: any) => {
          const cat = t.categoria || 'Outros'
          categoryMap[cat] = (categoryMap[cat] || 0) + Math.abs(t.valor)
        })

      const categoryDistribution = Object.entries(categoryMap).map(([name, value], index) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value: value as number,
        color: colors[index % colors.length]
      }))

      const last7Days = []
      for (let i = 6; i >= 0; i--) {
        const date = subDays(new Date(), i)
        const dateStr = format(date, 'dd/MM')
        
        const dayTransactions = transactionsData.filter((t: any) => {
          const tDate = new Date(t.data)
          return format(tDate, 'dd/MM') === dateStr
        })

        const valor = dayTransactions.reduce((sum: number, t: any) => sum + t.valor, 0)
        last7Days.push({ name: dateStr, valor })
      }

      const last6Months = []
      for (let i = 5; i >= 0; i--) {
        const date = new Date()
        date.setMonth(date.getMonth() - i)
        const monthName = format(date, 'MMM', { locale: ptBR })
        
        const monthStart = startOfMonth(date)
        const monthEnd = endOfMonth(date)
        
        const monthTransactions = transactionsData.filter((t: any) => {
          const tDate = new Date(t.data)
          return tDate >= monthStart && tDate <= monthEnd
        })

        const receitas = monthTransactions
          .filter((t: any) => t.valor > 0)
          .reduce((sum: number, t: any) => sum + t.valor, 0)
        
        const despesas = monthTransactions
          .filter((t: any) => t.valor < 0)
          .reduce((sum: number, t: any) => sum + Math.abs(t.valor), 0)

        last6Months.push({ name: monthName, receitas, despesas })
      }

      setChartData({
        monthlyExpenses: last6Months,
        categoryDistribution,
        cashFlow: last7Days
      })
      
      showToast('Relatórios carregados com sucesso!', 'success')
    } catch (error) {
      console.error('Erro ao carregar relatórios:', error)
      showToast('Erro ao carregar relatórios. Tente novamente.', 'error')
      setChartData({
        monthlyExpenses: [],
        categoryDistribution: [],
        cashFlow: []
      })
      setSummary({ receitas: 0, despesas: 0, saldo: 0 })
    } finally {
      setLoading(false)
    }
  }

  const exportPDF = () => {
    try {
      const periodoLabel = {
        'semana': 'Última Semana',
        'mês': 'Último Mês',
        'trimêstre': 'Último Trimêstre',
        'ano': 'Último Ano'
      }[period] || 'Período Atual';
      
      const fileName = exportCategoriesToPDF(
        chartData.categoryDistribution,
        periodoLabel
      );
      
      showToast(`PDF exportado: ${fileName}`, 'success');
    } catch (error) {
      console.error('Erro ao exportar PDF:', error);
      showToast('Erro ao exportar PDF. Tente novamente.', 'error');
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Carregando relatórios...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      <Sidebar />
      
      <div className="flex-1 md:ml-64">
        <div className="p-6 pb-24 md:pb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Relatórios Financeiros
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Análise completa das suas finanças
              </p>
            </div>

            <div className="flex gap-3 flex-wrap">
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white"
              >
                <option value="semana">Está Semana</option>
                <option value="mês">Este Mês</option>
                <option value="trimêstre">Trimêstre</option>
                <option value="ano">Ano</option>
              </select>

              <button
                onClick={exportPDF}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 transition-colors"
              >
                <Download size={20} />
                Exportar PDF
              </button>
            </div>
          </div>

          {chartData.monthlyExpenses.length === 0 && chartData.categoryDistribution.length === 0 && chartData.cashFlow.length === 0 ? (
            <div className="col-span-full">
              <EmptyState
                icon={BarChart3}
                title="Sem dados para exibir"
                description="Não há transações suficientes para gerar relatórios. Adicione transações para visualizar seus gráficos financeiros."
              />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {chartData.monthlyExpenses.length > 0 && (
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                        <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                        Receitas vs Despesas
                      </h2>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={chartData.monthlyExpenses}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                        <XAxis dataKey="name" stroke="#6b7280" />
                        <YAxis stroke="#6b7280" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#1f2937', 
                            border: 'none',
                            borderRadius: '8px',
                            color: '#fff'
                          }}
                        />
                        <Legend />
                        <Bar dataKey="receitas" fill="#10b981" name="Receitas" radius={[8, 8, 0, 0]} />
                        <Bar dataKey="despesas" fill="#ef4444" name="Despesas" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {chartData.categoryDistribution.length > 0 && (
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                        <PieChart className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                        Distribuição por Categoria
                      </h2>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                      <RechartsPie>
                        <Pie
                          data={chartData.categoryDistribution}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {chartData.categoryDistribution.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#1f2937', 
                            border: 'none',
                            borderRadius: '8px',
                            color: '#fff'
                          }}
                        />
                      </RechartsPie>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {chartData.cashFlow.length > 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                      <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      Fluxo de Caixa Semanal
                    </h2>
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData.cashFlow}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                      <XAxis dataKey="name" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1f2937', 
                          border: 'none',
                          borderRadius: '8px',
                          color: '#fff'
                        }}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="valor" 
                        stroke="#3b82f6" 
                        strokeWidth={3}
                        name="Fluxo de Caixa"
                        dot={{ fill: '#3b82f6', r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
              <p className="text-sm opacity-90 mb-2">Total de Receitas</p>
              <p className="text-3xl font-bold">R$ {summary.receitas.toFixed(2)}</p>
              <p className="text-sm mt-2 opacity-75">Baseado em {transactions.filter(t => t.valor > 0).length} transações</p>
            </div>

            <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-lg shadow-lg p-6 text-white">
              <p className="text-sm opacity-90 mb-2">Total de Despesas</p>
              <p className="text-3xl font-bold">R$ {summary.despesas.toFixed(2)}</p>
              <p className="text-sm mt-2 opacity-75">Baseado em {transactions.filter(t => t.valor < 0).length} transações</p>
            </div>

            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
              <p className="text-sm opacity-90 mb-2">Saldo Líquido</p>
              <p className="text-3xl font-bold">R$ {summary.saldo.toFixed(2)}</p>
              <p className="text-sm mt-2 opacity-75">Total de {transactions.length} transações</p>
            </div>
          </div>
        </div>
      </div>

      <MobileNav />
    </div>
  )
}
