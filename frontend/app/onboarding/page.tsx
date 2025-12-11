'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import Logo from '@/components/Logo';
import { 
  DollarSign, 
  Home, 
  Zap, 
  Wifi, 
  Car, 
  Heart, 
  ShoppingCart,
  Utensils,
  GraduationCap,
  Dumbbell,
  Tv,
  CreditCard,
  ChevronRight,
  ChevronLeft,
  Check,
  MessageCircle,
  Bell,
  PlusCircle,
  Smartphone,
  Briefcase,
  Building2,
  User,
  Calendar,
  Wallet,
  Coffee,
  Gift,
  TrendingUp,
  Users,
  Plus,
  X
} from 'lucide-react';

interface FonteRenda {
  id: string;
  nome: string;
  valor: string;
  dia: string;
  diaUtil: boolean;
  enabled: boolean;
  icon: string;
}

interface ClienteRecorrente {
  id: string;
  nome: string;
  valorMedio: string;
  frequencia: 'semanal' | 'quinzenal' | 'mensal' | 'eventual';
}

const defaultCategories = [
  { id: 'alimentacao', name: 'Alimentação', icon: 'Utensils', selected: true },
  { id: 'transporte', name: 'Transporte', icon: 'Car', selected: true },
  { id: 'moradia', name: 'Moradia', icon: 'Home', selected: true },
  { id: 'saude', name: 'Saúde', icon: 'Heart', selected: true },
  { id: 'educacao', name: 'Educação', icon: 'GraduationCap', selected: false },
  { id: 'lazer', name: 'Lazer', icon: 'Tv', selected: true },
  { id: 'compras', name: 'Compras', icon: 'ShoppingCart', selected: false },
  { id: 'academia', name: 'Academia', icon: 'Dumbbell', selected: false },
  { id: 'assinaturas', name: 'Assinaturas', icon: 'CreditCard', selected: true },
];

const defaultFixedExpenses = [
  { id: 'aluguel', name: 'Aluguel', icon: 'Home', value: '', day: '', isVariable: false, enabled: false },
  { id: 'energia', name: 'Energia Elétrica', icon: 'Zap', value: '', day: '', isVariable: true, enabled: false },
  { id: 'agua', name: 'Água', icon: 'Home', value: '', day: '', isVariable: true, enabled: false },
  { id: 'internet', name: 'Internet', icon: 'Wifi', value: '', day: '', isVariable: false, enabled: false },
  { id: 'celular', name: 'Celular', icon: 'Smartphone', value: '', day: '', isVariable: false, enabled: false },
  { id: 'streaming', name: 'Streaming (Netflix, etc)', icon: 'Tv', value: '', day: '', isVariable: false, enabled: false },
  { id: 'academia', name: 'Academia', icon: 'Dumbbell', value: '', day: '', isVariable: false, enabled: false },
  { id: 'seguro', name: 'Seguro', icon: 'Heart', value: '', day: '', isVariable: false, enabled: false },
];

const defaultFontesRendaCLT: FonteRenda[] = [
  { id: 'salario', nome: 'Salário', valor: '', dia: '5', diaUtil: true, enabled: true, icon: 'Wallet' },
  { id: 'vale_salarial', nome: 'Vale Salarial (Adiantamento)', valor: '', dia: '20', diaUtil: false, enabled: false, icon: 'Wallet' },
  { id: 'vale_alimentacao', nome: 'Vale Alimentação', valor: '', dia: '1', diaUtil: false, enabled: false, icon: 'Utensils' },
  { id: 'vale_refeicao', nome: 'Vale Refeição', valor: '', dia: '1', diaUtil: false, enabled: false, icon: 'Coffee' },
  { id: 'vale_transporte', nome: 'Vale Transporte', valor: '', dia: '1', diaUtil: false, enabled: false, icon: 'Car' },
  { id: 'decimo_terceiro', nome: '13º Salário', valor: '', dia: '20', diaUtil: false, enabled: false, icon: 'Gift' },
  { id: 'bonus', nome: 'Bônus/PLR', valor: '', dia: '15', diaUtil: false, enabled: false, icon: 'TrendingUp' },
];

const iconMap: Record<string, any> = {
  Utensils, Car, Home, Heart, GraduationCap, Tv, ShoppingCart, Dumbbell, CreditCard, 
  Zap, Wifi, Smartphone, Briefcase, Building2, User, Calendar, Wallet, Coffee, Gift, 
  TrendingUp, Users
};

export default function OnboardingPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);
  
  const [tipoTrabalho, setTipoTrabalho] = useState<'clt' | 'autonomo' | null>(null);
  const [fontesRendaCLT, setFontesRendaCLT] = useState<FonteRenda[]>(defaultFontesRendaCLT);
  const [rendaMediaAutonomo, setRendaMediaAutonomo] = useState('');
  const [clientesRecorrentes, setClientesRecorrentes] = useState<ClienteRecorrente[]>([]);
  const [metaDistribuicao, setMetaDistribuicao] = useState({
    fixos: 50,
    variaveis: 30,
    reserva: 10,
    investimentos: 10
  });
  
  const [fixedExpenses, setFixedExpenses] = useState(defaultFixedExpenses);
  const [categories, setCategories] = useState(defaultCategories);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  const handleFonteRendaToggle = (id: string) => {
    setFontesRendaCLT(prev => prev.map(fonte => 
      fonte.id === id ? { ...fonte, enabled: !fonte.enabled } : fonte
    ));
  };

  const handleFonteRendaChange = (id: string, field: string, value: string | boolean) => {
    setFontesRendaCLT(prev => prev.map(fonte => {
      if (fonte.id !== id) return fonte;
      
      const updated = { ...fonte, [field]: value };
      
      if (field === 'diaUtil' && value === true && (!updated.dia || updated.dia === '')) {
        updated.dia = '5';
      }
      
      return updated;
    }));
  };

  const handleAddCliente = () => {
    setClientesRecorrentes(prev => [...prev, {
      id: `cliente_${Date.now()}`,
      nome: '',
      valorMedio: '',
      frequencia: 'mensal'
    }]);
  };

  const handleRemoveCliente = (id: string) => {
    setClientesRecorrentes(prev => prev.filter(c => c.id !== id));
  };

  const handleClienteChange = (id: string, field: string, value: string) => {
    setClientesRecorrentes(prev => prev.map(cliente => 
      cliente.id === id ? { ...cliente, [field]: value } : cliente
    ));
  };

  const handleFixedExpenseToggle = (id: string) => {
    setFixedExpenses(prev => prev.map(exp => 
      exp.id === id ? { ...exp, enabled: !exp.enabled } : exp
    ));
  };

  const handleFixedExpenseChange = (id: string, field: string, value: string | boolean) => {
    setFixedExpenses(prev => prev.map(exp => 
      exp.id === id ? { ...exp, [field]: value } : exp
    ));
  };

  const handleCategoryToggle = (id: string) => {
    setCategories(prev => prev.map(cat => 
      cat.id === id ? { ...cat, selected: !cat.selected } : cat
    ));
  };

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const canProceedStep1 = tipoTrabalho !== null;
  
  const canProceedStep2 = () => {
    if (tipoTrabalho === 'clt') {
      const fontesAtivas = fontesRendaCLT.filter(f => f.enabled);
      return fontesAtivas.length > 0 && fontesAtivas.every(f => f.valor && f.dia);
    } else {
      return rendaMediaAutonomo !== '';
    }
  };

  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);

  const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '551731988747';

  const calcularRendaTotal = () => {
    if (tipoTrabalho === 'clt') {
      return fontesRendaCLT
        .filter(f => f.enabled && f.valor)
        .reduce((sum, f) => sum + parseFloat(f.valor || '0'), 0);
    }
    return parseFloat(rendaMediaAutonomo || '0');
  };

  const handleComplete = async () => {
    setSaving(true);
    try {
      const fontesRenda = tipoTrabalho === 'clt' 
        ? fontesRendaCLT.filter(f => f.enabled && f.valor).map(f => ({
            tipo: f.id,
            nome: f.nome,
            valor: parseFloat(f.valor) || 0,
            diaRecebimento: parseInt(f.dia) || 5,
            diaUtil: f.diaUtil || false
          }))
        : [{
            tipo: 'renda_variavel',
            nome: 'Renda Variável',
            valor: parseFloat(rendaMediaAutonomo) || 0,
            diaRecebimento: null,
            diaUtil: false
          }];

      const clientesSanitizados = tipoTrabalho === 'autonomo' 
        ? clientesRecorrentes
            .filter(c => c.nome && c.nome.trim() !== '' && c.valorMedio && parseFloat(c.valorMedio) > 0)
            .map(c => ({
              nome: c.nome.trim(),
              valorMedio: parseFloat(c.valorMedio) || 0,
              frequencia: c.frequencia || 'mensal'
            }))
        : [];

      await api.auth.updateProfile({
        tipoTrabalho,
        rendaMensal: calcularRendaTotal(),
        fontesRenda,
        clientesRecorrentes: clientesSanitizados,
        metaDistribuicao: {
          fixos: metaDistribuicao.fixos,
          variaveis: metaDistribuicao.variaveis,
          extra: metaDistribuicao.reserva,
          investimentos: metaDistribuicao.investimentos
        },
        onboardingCompleto: true
      });

      const selectedCategories = categories.filter(c => c.selected);
      for (const cat of selectedCategories) {
        try {
          await api.categories.create({ name: cat.name, icon: cat.icon });
        } catch (e) {
          console.log('Categoria já existe ou erro:', cat.name);
        }
      }

      if (tipoTrabalho === 'clt') {
        for (const fonte of fontesRendaCLT.filter(f => f.enabled && f.valor && f.dia)) {
          try {
            await api.recurringTransactions.create({
              descricao: fonte.nome,
              valor: parseFloat(fonte.valor) || 0,
              categoria: 'Renda',
              tipo: 'receita',
              frequencia: fonte.id === 'decimo_terceiro' ? 'anual' : 'mensal',
              diaDoMes: parseInt(fonte.dia),
              diaUtil: fonte.diaUtil || false,
              notificarAntes: true,
              diasNotificacao: 1,
              isVariavel: false,
              ativo: true
            });
          } catch (e) {
            console.log('Erro ao criar recorrente de renda:', fonte.nome);
          }
        }
      } else if (tipoTrabalho === 'autonomo' && clientesSanitizados.length > 0) {
        const frequenciaMap: Record<string, string> = {
          'semanal': 'semanal',
          'quinzenal': 'semanal',
          'mensal': 'mensal',
          'eventual': 'mensal'
        };
        for (const cliente of clientesSanitizados) {
          try {
            await api.recurringTransactions.create({
              descricao: `Cliente: ${cliente.nome}`,
              valor: cliente.valorMedio,
              categoria: 'Renda',
              tipo: 'receita',
              frequencia: frequenciaMap[cliente.frequencia] || 'mensal',
              diaDoMes: 15,
              notificarAntes: false,
              diasNotificacao: 0,
              isVariavel: true,
              ativo: true
            });
          } catch (e) {
            console.log('Erro ao criar recorrente de cliente:', cliente.nome);
          }
        }
      }

      const enabledExpenses = fixedExpenses.filter(e => e.enabled && e.day);
      for (const expense of enabledExpenses) {
        try {
          await api.recurringTransactions.create({
            descricao: expense.name,
            valor: expense.isVariable ? 0 : parseFloat(expense.value) || 0,
            categoria: 'Moradia',
            tipo: 'despesa',
            frequencia: 'mensal',
            diaDoMes: parseInt(expense.day),
            notificarAntes: true,
            diasNotificacao: 2,
            isVariavel: expense.isVariable,
            ativo: true
          });
        } catch (e) {
          console.log('Erro ao criar recorrente:', expense.name);
        }
      }

      setShowWhatsAppModal(true);
    } catch (error) {
      console.error('Erro ao salvar onboarding:', error);
      alert('Erro ao salvar. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenWhatsApp = () => {
    const message = encodeURIComponent('Oi! Acabei de me cadastrar no MarcaAI e quero começar a registrar meus gastos!');
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, '_blank');
    router.push('/dashboard');
  };

  const handleSkipWhatsApp = () => {
    router.push('/dashboard');
  };

  const renderProgressBar = () => (
    <div className="flex items-center justify-center mb-8">
      {[1, 2, 3, 4, 5].map((step) => (
        <div key={step} className="flex items-center">
          <div 
            className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
              step < currentStep 
                ? 'bg-green-500 text-white' 
                : step === currentStep 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-500'
            }`}
          >
            {step < currentStep ? <Check size={20} /> : step}
          </div>
          {step < 5 && (
            <div 
              className={`w-8 h-1 mx-1 transition-all ${
                step < currentStep ? 'bg-green-500' : 'bg-gray-200'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <Briefcase size={48} className="mx-auto text-blue-600 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900">Como você recebe sua renda?</h2>
        <p className="text-gray-600 mt-2">Isso nos ajuda a entender melhor seu perfil financeiro</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={() => setTipoTrabalho('clt')}
          className={`p-6 rounded-xl border-2 transition-all text-left ${
            tipoTrabalho === 'clt' 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              tipoTrabalho === 'clt' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'
            }`}>
              <Building2 size={24} />
            </div>
            <div className="flex-1">
              <h3 className={`font-semibold text-lg ${tipoTrabalho === 'clt' ? 'text-blue-700' : 'text-gray-900'}`}>
                CLT / Assalariado
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Recebo salário fixo em datas específicas (ex: dia 5, dia 20)
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">Salário</span>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">VA/VR</span>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">13º</span>
              </div>
            </div>
            {tipoTrabalho === 'clt' && (
              <Check className="text-blue-500" size={24} />
            )}
          </div>
        </button>

        <button
          onClick={() => setTipoTrabalho('autonomo')}
          className={`p-6 rounded-xl border-2 transition-all text-left ${
            tipoTrabalho === 'autonomo' 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              tipoTrabalho === 'autonomo' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'
            }`}>
              <User size={24} />
            </div>
            <div className="flex-1">
              <h3 className={`font-semibold text-lg ${tipoTrabalho === 'autonomo' ? 'text-blue-700' : 'text-gray-900'}`}>
                Autônomo / Prestador de Serviços
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Minha renda varia de acordo com os trabalhos realizados
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">Freelancer</span>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">MEI</span>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">PJ</span>
              </div>
            </div>
            {tipoTrabalho === 'autonomo' && (
              <Check className="text-blue-500" size={24} />
            )}
          </div>
        </button>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      {tipoTrabalho === 'clt' ? (
        <>
          <div className="text-center mb-6">
            <Wallet size={48} className="mx-auto text-blue-600 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900">Suas fontes de renda</h2>
            <p className="text-gray-600 mt-2">Informe seus recebimentos fixos e os dias de pagamento</p>
          </div>

          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
            {fontesRendaCLT.map((fonte) => {
              const IconComponent = iconMap[fonte.icon] || Wallet;
              return (
                <div 
                  key={fonte.id}
                  className={`p-4 rounded-lg border transition-all ${
                    fonte.enabled 
                      ? 'border-green-500 bg-green-50' 
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleFonteRendaToggle(fonte.id)}
                      className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-all ${
                        fonte.enabled 
                          ? 'bg-green-600 border-green-600 text-white' 
                          : 'border-gray-300'
                      }`}
                    >
                      {fonte.enabled && <Check size={14} />}
                    </button>
                    <IconComponent size={24} className={fonte.enabled ? 'text-green-600' : 'text-gray-400'} />
                    <span className={`font-medium flex-1 ${fonte.enabled ? 'text-gray-900' : 'text-gray-500'}`}>
                      {fonte.nome}
                    </span>
                  </div>

                  {fonte.enabled && (
                    <div className="mt-4 pl-9">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Valor (R$)</label>
                          <input
                            type="number"
                            value={fonte.valor}
                            onChange={(e) => handleFonteRendaChange(fonte.id, 'valor', e.target.value)}
                            placeholder="Ex: 3500"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">
                            {fonte.diaUtil ? 'Dia útil do recebimento' : 'Dia do mês'}
                          </label>
                          {fonte.diaUtil ? (
                            <select
                              value={fonte.dia}
                              onChange={(e) => handleFonteRendaChange(fonte.id, 'dia', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900"
                            >
                              <option value="1">1º dia útil</option>
                              <option value="2">2º dia útil</option>
                              <option value="3">3º dia útil</option>
                              <option value="4">4º dia útil</option>
                              <option value="5">5º dia útil</option>
                              <option value="6">6º dia útil</option>
                              <option value="7">7º dia útil</option>
                              <option value="8">8º dia útil</option>
                              <option value="9">9º dia útil</option>
                              <option value="10">10º dia útil</option>
                            </select>
                          ) : (
                            <input
                              type="number"
                              min="1"
                              max="31"
                              value={fonte.dia}
                              onChange={(e) => handleFonteRendaChange(fonte.id, 'dia', e.target.value)}
                              placeholder="Ex: 20"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900"
                            />
                          )}
                        </div>
                      </div>
                      {(fonte.id === 'salario' || fonte.id === 'vale_salarial') && (
                        <div className="mt-2">
                          <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={fonte.diaUtil}
                              onChange={(e) => handleFonteRendaChange(fonte.id, 'diaUtil', e.target.checked)}
                              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            Recebo em dia útil (ex: 5º dia útil do mês)
                          </label>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {fontesRendaCLT.some(f => f.enabled && f.valor) && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-700">Renda mensal total:</span>
                <span className="text-xl font-bold text-blue-600">
                  R$ {calcularRendaTotal().toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="text-center mb-6">
            <TrendingUp size={48} className="mx-auto text-blue-600 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900">Sua renda variável</h2>
            <p className="text-gray-600 mt-2">Informe uma estimativa da sua renda mensal média</p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Renda Média Mensal (R$)</label>
              <input
                type="number"
                value={rendaMediaAutonomo}
                onChange={(e) => setRendaMediaAutonomo(e.target.value)}
                placeholder="Ex: 5000"
                className="w-full px-4 py-4 text-xl border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900 text-center"
              />
              <p className="text-sm text-gray-500 mt-2 text-center">
                Não precisa ser exato, é só uma estimativa para te ajudar no planejamento
              </p>
            </div>

            <div className="border-t pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-900">Clientes Recorrentes</h3>
                  <p className="text-sm text-gray-600">Opcional: cadastre clientes com pagamentos previstos</p>
                </div>
                <button
                  onClick={handleAddCliente}
                  className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
                >
                  <Plus size={20} />
                  Adicionar
                </button>
              </div>

              {clientesRecorrentes.length === 0 ? (
                <div className="text-center py-6 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                  <Users size={32} className="mx-auto text-gray-400 mb-2" />
                  <p className="text-gray-500 text-sm">Nenhum cliente cadastrado ainda</p>
                  <button
                    onClick={handleAddCliente}
                    className="mt-2 text-blue-600 hover:underline text-sm"
                  >
                    Adicionar cliente recorrente
                  </button>
                </div>
              ) : (
                <div className="space-y-3 max-h-[200px] overflow-y-auto">
                  {clientesRecorrentes.map((cliente) => (
                    <div key={cliente.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-start gap-3">
                        <div className="flex-1 grid grid-cols-3 gap-3">
                          <input
                            type="text"
                            value={cliente.nome}
                            onChange={(e) => handleClienteChange(cliente.id, 'nome', e.target.value)}
                            placeholder="Nome do cliente"
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900"
                          />
                          <input
                            type="number"
                            value={cliente.valorMedio}
                            onChange={(e) => handleClienteChange(cliente.id, 'valorMedio', e.target.value)}
                            placeholder="Valor médio"
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900"
                          />
                          <select
                            value={cliente.frequencia}
                            onChange={(e) => handleClienteChange(cliente.id, 'frequencia', e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900"
                          >
                            <option value="semanal">Semanal</option>
                            <option value="quinzenal">Quinzenal</option>
                            <option value="mensal">Mensal</option>
                            <option value="eventual">Eventual</option>
                          </select>
                        </div>
                        <button
                          onClick={() => handleRemoveCliente(cliente.id)}
                          className="text-red-500 hover:text-red-600 p-1"
                        >
                          <X size={20} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );

  const handleDistribuicaoChange = (categoria: keyof typeof metaDistribuicao, valor: number) => {
    const novoValor = Math.max(0, Math.min(100, valor));
    setMetaDistribuicao(prev => ({ ...prev, [categoria]: novoValor }));
  };

  const totalDistribuicao = metaDistribuicao.fixos + metaDistribuicao.variaveis + metaDistribuicao.reserva + metaDistribuicao.investimentos;

  const renderStep3 = () => (
    <div className="space-y-6 max-w-lg mx-auto">
      <div className="text-center mb-6">
        <DollarSign size={48} className="mx-auto text-blue-600 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900">Meta de Distribuição</h2>
        <p className="text-gray-600 mt-2">Como você quer distribuir sua renda?</p>
      </div>

      <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
        <div className="flex justify-between items-center">
          <span className="font-medium text-gray-700">Sua renda mensal:</span>
          <span className="text-xl font-bold text-blue-600">
            R$ {calcularRendaTotal().toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      <div className="space-y-5">
        <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="font-medium text-gray-900">Gastos Fixos</span>
            </div>
            <div className="text-right">
              <span className="text-lg font-bold text-red-600">{metaDistribuicao.fixos}%</span>
              <p className="text-xs text-gray-500">
                R$ {(calcularRendaTotal() * metaDistribuicao.fixos / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
          <input
            type="range"
            min="20"
            max="70"
            value={metaDistribuicao.fixos}
            onChange={(e) => handleDistribuicaoChange('fixos', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-500"
          />
          <p className="text-xs text-gray-500 mt-1 text-center">Aluguel, contas, assinaturas</p>
        </div>

        <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-orange-500"></div>
              <span className="font-medium text-gray-900">Gastos Variáveis</span>
            </div>
            <div className="text-right">
              <span className="text-lg font-bold text-orange-600">{metaDistribuicao.variaveis}%</span>
              <p className="text-xs text-gray-500">
                R$ {(calcularRendaTotal() * metaDistribuicao.variaveis / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
          <input
            type="range"
            min="10"
            max="50"
            value={metaDistribuicao.variaveis}
            onChange={(e) => handleDistribuicaoChange('variaveis', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
          />
          <p className="text-xs text-gray-500 mt-1 text-center">Alimentação, transporte, lazer</p>
        </div>

        <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span className="font-medium text-gray-900">Reserva / Emergência</span>
            </div>
            <div className="text-right">
              <span className="text-lg font-bold text-blue-600">{metaDistribuicao.reserva}%</span>
              <p className="text-xs text-gray-500">
                R$ {(calcularRendaTotal() * metaDistribuicao.reserva / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="30"
            value={metaDistribuicao.reserva}
            onChange={(e) => handleDistribuicaoChange('reserva', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <p className="text-xs text-gray-500 mt-1 text-center">Imprevistos e emergências</p>
        </div>

        <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="font-medium text-gray-900">Investimentos</span>
            </div>
            <div className="text-right">
              <span className="text-lg font-bold text-green-600">{metaDistribuicao.investimentos}%</span>
              <p className="text-xs text-gray-500">
                R$ {(calcularRendaTotal() * metaDistribuicao.investimentos / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="30"
            value={metaDistribuicao.investimentos}
            onChange={(e) => handleDistribuicaoChange('investimentos', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-500"
          />
          <p className="text-xs text-gray-500 mt-1 text-center">Poupança, ações, fundos</p>
        </div>
      </div>

      <div className={`p-4 rounded-xl border ${totalDistribuicao === 100 ? 'bg-green-50 border-green-300' : 'bg-yellow-50 border-yellow-300'}`}>
        <div className="flex justify-between items-center">
          <span className="font-medium text-gray-700">Total:</span>
          <span className={`text-xl font-bold ${totalDistribuicao === 100 ? 'text-green-600' : 'text-yellow-600'}`}>
            {totalDistribuicao}%
          </span>
        </div>
        {totalDistribuicao !== 100 && (
          <p className="text-sm text-yellow-700 mt-2 text-center">
            Ajuste os valores para que a soma seja 100%
          </p>
        )}
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <Home size={48} className="mx-auto text-blue-600 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900">Suas despesas fixas</h2>
        <p className="text-gray-600 mt-2">Marque as contas que você paga todo mês</p>
      </div>

      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
        {fixedExpenses.map((expense) => {
          const IconComponent = iconMap[expense.icon] || Home;
          return (
            <div 
              key={expense.id}
              className={`p-4 rounded-lg border transition-all ${
                expense.enabled 
                  ? 'border-red-400 bg-red-50' 
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleFixedExpenseToggle(expense.id)}
                  className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-all ${
                    expense.enabled 
                      ? 'bg-red-500 border-red-500 text-white' 
                      : 'border-gray-300'
                  }`}
                >
                  {expense.enabled && <Check size={14} />}
                </button>
                <IconComponent size={24} className={expense.enabled ? 'text-red-500' : 'text-gray-400'} />
                <span className={`font-medium flex-1 ${expense.enabled ? 'text-gray-900' : 'text-gray-500'}`}>
                  {expense.name}
                </span>
              </div>

              {expense.enabled && (
                <div className="mt-4 grid grid-cols-2 gap-3 pl-9">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Dia do vencimento</label>
                    <input
                      type="number"
                      min="1"
                      max="31"
                      value={expense.day}
                      onChange={(e) => handleFixedExpenseChange(expense.id, 'day', e.target.value)}
                      placeholder="Ex: 10"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      {expense.isVariable ? 'Valor médio' : 'Valor fixo'}
                    </label>
                    <input
                      type="number"
                      value={expense.value}
                      onChange={(e) => handleFixedExpenseChange(expense.id, 'value', e.target.value)}
                      placeholder={expense.isVariable ? 'Opcional' : 'R$'}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={expense.isVariable}
                        onChange={(e) => handleFixedExpenseChange(expense.id, 'isVariable', e.target.checked)}
                        className="rounded border-gray-300"
                      />
                      Valor variável (só lembrete, sem valor automático)
                    </label>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="text-center mt-4">
        <p className="text-sm text-gray-500">
          Você pode adicionar mais despesas depois no app
        </p>
      </div>
    </div>
  );

  const renderStep5 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <MessageCircle size={48} className="mx-auto text-green-500 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900">Tudo pronto!</h2>
        <p className="text-gray-600 mt-2">Veja como usar o MarcaAI no dia a dia</p>
      </div>

      <div className="p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg border border-blue-200 mb-4">
        <h3 className="font-semibold text-gray-900 mb-2">Resumo do seu perfil:</h3>
        <div className="space-y-1 text-sm">
          <p className="text-gray-700">
            <span className="font-medium">Tipo:</span> {tipoTrabalho === 'clt' ? 'CLT / Assalariado' : 'Autônomo / Prestador de Serviços'}
          </p>
          <p className="text-gray-700">
            <span className="font-medium">Renda mensal:</span> R$ {calcularRendaTotal().toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          {tipoTrabalho === 'clt' && (
            <p className="text-gray-700">
              <span className="font-medium">Fontes de renda:</span> {fontesRendaCLT.filter(f => f.enabled).map(f => f.nome).join(', ')}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="p-4 bg-green-50 rounded-lg border border-green-200">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
              <MessageCircle size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Registre pelo WhatsApp</h3>
              <p className="text-sm text-gray-600 mt-1">
                Mande mensagem de texto ou áudio:
              </p>
              <div className="mt-2 bg-white rounded-lg p-3 text-sm">
                <p className="text-gray-700">"Gastei 50 reais no mercado"</p>
                <p className="text-gray-700 mt-1">"Recebi 3500 de salário"</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
              <Bell size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Receba lembretes</h3>
              <p className="text-sm text-gray-600 mt-1">
                {tipoTrabalho === 'clt' 
                  ? 'Você receberá lembretes dos seus recebimentos e contas a pagar.'
                  : 'Suas contas fixas vão gerar lembretes antes do vencimento.'}
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
              <PlusCircle size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Cadastre contas pelo WhatsApp</h3>
              <p className="text-sm text-gray-600 mt-1">
                Você também pode cadastrar novas contas fixas por áudio ou texto:
              </p>
              <div className="mt-2 bg-white rounded-lg p-3 text-sm">
                <p className="text-gray-700">"Cadastrar conta fixa de internet 150 dia 10"</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const canProceed = () => {
    if (currentStep === 1) return canProceedStep1;
    if (currentStep === 2) return canProceedStep2();
    return true;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 w-full max-w-xl">
        <div className="flex justify-center mb-6">
          <Logo size="md" />
        </div>

        {renderProgressBar()}

        <div className="min-h-[400px]">
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
          {currentStep === 4 && renderStep4()}
          {currentStep === 5 && renderStep5()}
        </div>

        <div className="flex justify-between mt-8">
          {currentStep > 1 ? (
            <button
              onClick={handleBack}
              className="flex items-center gap-2 px-6 py-3 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ChevronLeft size={20} />
              Voltar
            </button>
          ) : (
            <button
              onClick={() => router.push('/dashboard')}
              className="px-6 py-3 text-gray-500 hover:text-gray-700 transition-colors"
            >
              Pular configuração
            </button>
          )}

          {currentStep < 5 ? (
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Próximo
              <ChevronRight size={20} />
            </button>
          ) : (
            <button
              onClick={handleComplete}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              {saving ? 'Salvando...' : 'Começar a usar!'}
              <Check size={20} />
            </button>
          )}
        </div>
      </div>

      {showWhatsAppModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-md animate-in fade-in zoom-in duration-300">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageCircle size={40} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Configuração concluída!</h2>
              <p className="text-gray-600 mt-2">
                Agora vamos começar sua primeira conversa no WhatsApp para você já poder registrar seus gastos.
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleOpenWhatsApp}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors font-semibold text-lg"
              >
                <MessageCircle size={24} />
                Abrir WhatsApp
              </button>
              
              <button
                onClick={handleSkipWhatsApp}
                className="w-full px-6 py-3 text-gray-500 hover:text-gray-700 transition-colors text-sm"
              >
                Pular por agora e ir para o Dashboard
              </button>
            </div>

            <p className="text-xs text-gray-400 text-center mt-4">
              Você pode iniciar a conversa pelo WhatsApp a qualquer momento
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
