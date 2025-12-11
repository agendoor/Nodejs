'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';

import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import PushNotificationPrompt from '@/components/PushNotificationPrompt';
import { User, Bell, Download, Trash2, Moon, Sun, Edit3, Save, X, Target, MessageCircle, Users, Plus, Phone, Wallet, Coffee, Car, Gift, TrendingUp, Utensils, DollarSign } from 'lucide-react';
import { api } from '@/lib/api';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '551731988747';

interface FonteRenda {
  id: string;
  nome: string;
  valor: string;
  dia: string;
  diaUtil: boolean;
  enabled: boolean;
  icon: string;
}

const defaultFontesRendaCLT: FonteRenda[] = [
  { id: 'salario', nome: 'Salário', valor: '', dia: '5', diaUtil: true, enabled: true, icon: 'Wallet' },
  { id: 'vale_salarial', nome: 'Vale Salarial (Adiantamento)', valor: '', dia: '20', diaUtil: false, enabled: false, icon: 'Wallet' },
  { id: 'vale_alimentacao', nome: 'Vale Alimentação', valor: '', dia: '1', diaUtil: false, enabled: false, icon: 'Utensils' },
  { id: 'vale_refeicao', nome: 'Vale Refeição', valor: '', dia: '1', diaUtil: false, enabled: false, icon: 'Coffee' },
  { id: 'vale_transporte', nome: 'Vale Transporte', valor: '', dia: '1', diaUtil: false, enabled: false, icon: 'Car' },
  { id: 'bonus', nome: 'Bônus/PLR', valor: '', dia: '15', diaUtil: false, enabled: false, icon: 'TrendingUp' },
];

const iconMap: Record<string, any> = {
  Wallet, Coffee, Car, Gift, TrendingUp, Utensils, DollarSign
};

export default function PerfilPage() {
  const { user, loading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [editMode, setEditMode] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editData, setEditData] = useState({
    nome: '',
    telefone: '',
    preferenciaNotificações: 'texto',
    rendaMensal: '',
    metaGastosFixos: ''
  });
  
  const [dependents, setDependents] = useState<any[]>([]);
  const [dependentsLoading, setDependentsLoading] = useState(false);
  const [showAddDependent, setShowAddDependent] = useState(false);
  const [newDependent, setNewDependent] = useState({ nome: '', telefone: '' });
  const [addingDependent, setAddingDependent] = useState(false);
  const [removingDependentId, setRemovingDependentId] = useState<string | null>(null);
  
  const [fontesRenda, setFontesRenda] = useState<FonteRenda[]>(defaultFontesRendaCLT);
  const [editingFontesRenda, setEditingFontesRenda] = useState(false);
  const [savingFontesRenda, setSavingFontesRenda] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      loadProfile();
      loadDependents();
    } else if (!loading) {
      setProfileLoading(false);
    }
  }, [user, loading]);

  const loadProfile = async () => {
    setProfileLoading(true);
    setProfileError(null);
    try {
      const response = await api.auth.getProfile();
      setProfile(response.data);
      setEditData({
        nome: response.data.nome || '',
        telefone: response.data.telefone || '',
        preferenciaNotificações: response.data.financialSettings?.preferenciaNotificações || 'texto',
        rendaMensal: response.data.financialSettings?.rendaMensal?.toString() || '',
        metaGastosFixos: response.data.financialSettings?.metaGastosFixos?.toString() || '50'
      });
      
      const existingFontes = response.data.financialSettings?.fontesRenda || [];
      if (existingFontes.length > 0) {
        const updatedFontes = defaultFontesRendaCLT.map(fonte => {
          const existing = existingFontes.find((f: any) => f.tipo === fonte.id);
          if (existing) {
            return {
              ...fonte,
              enabled: true,
              valor: existing.valor?.toString() || '',
              dia: existing.diaRecebimento?.toString() || fonte.dia,
              diaUtil: existing.diaUtil || false
            };
          }
          return fonte;
        });
        setFontesRenda(updatedFontes);
      }
    } catch (error: any) {
      console.error('Erro ao carregar perfil:', error);
      setProfileError(error.message || 'Erro ao carregar perfil');
    } finally {
      setProfileLoading(false);
    }
  };

  const loadDependents = async () => {
    setDependentsLoading(true);
    try {
      const response = await api.dependents.list();
      if (response.success) {
        setDependents(response.data || []);
      } else {
        console.error('Erro ao carregar dependentes:', response.message);
      }
    } catch (error: any) {
      console.error('Erro ao carregar dependentes:', error);
    } finally {
      setDependentsLoading(false);
    }
  };

  const handleAddDependent = async () => {
    if (!newDependent.nome.trim() || !newDependent.telefone.trim()) {
      alert('Nome e telefone são obrigatórios');
      return;
    }
    
    setAddingDependent(true);
    try {
      await api.dependents.add({
        nome: newDependent.nome.trim(),
        telefone: newDependent.telefone.replace(/\D/g, '')
      });
      setNewDependent({ nome: '', telefone: '' });
      setShowAddDependent(false);
      await loadDependents();
    } catch (error: any) {
      console.error('Erro ao adicionar dependente:', error);
      alert(error.message || 'Erro ao adicionar dependente');
    } finally {
      setAddingDependent(false);
    }
  };

  const handleRemoveDependent = async (id: string) => {
    if (!confirm('Tem certeza que deseja remover este dependente?')) return;
    
    setRemovingDependentId(id);
    try {
      await api.dependents.remove(id);
      await loadDependents();
    } catch (error: any) {
      console.error('Erro ao remover dependente:', error);
      alert(error.message || 'Erro ao remover dependente');
    } finally {
      setRemovingDependentId(null);
    }
  };

  const formatPhoneNumber = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 13) {
      return `+${cleaned.slice(0, 2)} (${cleaned.slice(2, 4)}) ${cleaned.slice(4, 9)}-${cleaned.slice(9)}`;
    } else if (cleaned.length === 11) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
    }
    return phone;
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEditData(prev => ({ ...prev, [name]: value }));
  };

  const handleStartEdit = () => {
    setEditData({
      nome: profile.nome || '',
      telefone: profile.telefone || '',
      preferenciaNotificações: profile.financialSettings?.preferenciaNotificações || 'texto',
      rendaMensal: profile.financialSettings?.rendaMensal?.toString() || '',
      metaGastosFixos: profile.financialSettings?.metaGastosFixos?.toString() || '50'
    });
    setEditMode(true);
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setEditData({
      nome: profile.nome || '',
      telefone: profile.telefone || '',
      preferenciaNotificações: profile.financialSettings?.preferenciaNotificações || 'texto',
      rendaMensal: profile.financialSettings?.rendaMensal?.toString() || '',
      metaGastosFixos: profile.financialSettings?.metaGastosFixos?.toString() || '50'
    });
  };

  const handleFonteRendaToggle = (id: string) => {
    setFontesRenda(prev => prev.map(fonte => 
      fonte.id === id ? { ...fonte, enabled: !fonte.enabled } : fonte
    ));
  };

  const handleFonteRendaChange = (id: string, field: string, value: string | boolean) => {
    setFontesRenda(prev => prev.map(fonte => {
      if (fonte.id !== id) return fonte;
      return { ...fonte, [field]: value };
    }));
  };

  const handleSaveFontesRenda = async () => {
    setSavingFontesRenda(true);
    try {
      const fontesRendaData = fontesRenda
        .filter(f => f.enabled && f.valor)
        .map(f => ({
          tipo: f.id,
          nome: f.nome,
          valor: parseFloat(f.valor) || 0,
          diaRecebimento: parseInt(f.dia) || 5,
          diaUtil: f.diaUtil || false
        }));
      
      const rendaTotal = fontesRendaData.reduce((sum, f) => sum + f.valor, 0);
      
      await api.auth.updateProfile({
        fontesRenda: fontesRendaData,
        rendaMensal: rendaTotal
      });
      
      await loadProfile();
      setEditingFontesRenda(false);
      alert('Fontes de renda atualizadas com sucesso!');
    } catch (error: any) {
      console.error('Erro ao salvar fontes de renda:', error);
      alert(error.message || 'Erro ao salvar fontes de renda');
    } finally {
      setSavingFontesRenda(false);
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await api.auth.updateProfile({
        nome: editData.nome,
        telefone: editData.telefone,
        preferenciaNotificações: editData.preferenciaNotificações,
        rendaMensal: editData.rendaMensal ? parseFloat(editData.rendaMensal) : undefined,
        metaGastosFixos: editData.metaGastosFixos ? parseFloat(editData.metaGastosFixos) : 50
      });
      await loadProfile();
      setEditMode(false);
    } catch (error: any) {
      console.error('Erro ao salvar perfil:', error);
      alert(error.message || 'Erro ao salvar perfil');
    } finally {
      setSaving(false);
    }
  };

  const handleExportData = () => {
    alert('Exportação de dados em desenvolvimento');
  };

  const [deleting, setDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    if (confirm('Tem certeza que deseja deletar sua conta? Esta ação não pode ser desfeita e todos os seus dados serão permanentemente removidos.')) {
      if (confirm('CONFIRMAR: Você realmente quer excluir sua conta e todos os dados? Digite OK para continuar.')) {
        setDeleting(true);
        try {
          await api.auth.deleteAccount();
          alert('Conta excluída com sucesso. Você será redirecionado.');
          await logout();
          router.push('/auth/login');
        } catch (error: any) {
          console.error('Erro ao deletar conta:', error);
          alert(error.message || 'Erro ao deletar conta. Tente novamente.');
        } finally {
          setDeleting(false);
        }
      }
    }
  };

  const handleOpenWhatsApp = () => {
    window.open(`https://wa.me/${WHATSAPP_NUMBER}`, '_blank');
  };

  if (loading || profileLoading) {
    return <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white">Carregando...</div>;
  }

  if (profileError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <p className="text-red-600 dark:text-red-400 mb-4">{profileError}</p>
        <button 
          onClick={loadProfile}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <p className="text-gray-600 dark:text-gray-400 mb-4">Perfil não encontrado</p>
        <button 
          onClick={() => router.push('/dashboard')}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Ir para o Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      
      <main className="flex-1 md:ml-64 p-4 md:p-8 pb-20 md:pb-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Perfil</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Gerencie suas informações pessoais</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <User size={24} className="text-blue-600" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Dados Pessoais</h2>
              </div>
              {!editMode ? (
                <button
                  onClick={handleStartEdit}
                  className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                >
                  <Edit3 size={18} />
                  Editar
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={handleCancelEdit}
                    className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <X size={18} />
                    Cancelar
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    <Save size={18} />
                    {saving ? 'Salvando...' : 'Salvar'}
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nome</label>
                <input
                  type="text"
                  name="nome"
                  value={editMode ? editData.nome : (profile.nome || '')}
                  onChange={handleEditChange}
                  readOnly={!editMode}
                  className={`w-full px-4 py-3 border rounded-lg text-gray-900 dark:text-white ${
                    editMode 
                      ? 'border-blue-500 bg-white dark:bg-gray-600 focus:ring-2 focus:ring-blue-500' 
                      : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700'
                  }`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
                <input
                  type="email"
                  value={profile.email || ''}
                  readOnly
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">O email não pode ser alterado</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Telefone</label>
                  <input
                    type="tel"
                    name="telefone"
                    value={editMode ? editData.telefone : (profile.telefone || '')}
                    onChange={handleEditChange}
                    readOnly={!editMode}
                    placeholder={editMode ? "(11) 99999-9999" : ""}
                    className={`w-full px-4 py-3 border rounded-lg text-gray-900 dark:text-white ${
                      editMode 
                        ? 'border-blue-500 bg-white dark:bg-gray-600 focus:ring-2 focus:ring-blue-500' 
                        : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">CPF</label>
                  <input
                    type="text"
                    value={profile.cpf || ''}
                    readOnly
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Número WhatsApp Associado</label>
                <div className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-gray-900 dark:text-white">
                  <p className="font-mono text-lg">
                    {profile.whatsappPhone ? (
                      <>
                        <span className="text-green-600 dark:text-green-400">✓</span> {profile.whatsappPhone}
                      </>
                    ) : (
                      <span className="text-gray-500">Nenhum número WhatsApp vinculado ainda</span>
                    )}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                    Este é o número usado para enviar comandos pelo WhatsApp Business
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
            <div className="flex items-center gap-2 mb-6">
              <Bell size={24} className="text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Preferências</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tema do App
                </label>
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center gap-3">
                    {theme === 'dark' ? (
                      <Moon size={24} className="text-blue-500" />
                    ) : (
                      <Sun size={24} className="text-yellow-500" />
                    )}
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {theme === 'dark' ? 'Modo Escuro' : 'Modo Claro'}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Escolha entre claro ou escuro
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={toggleTheme}
                    className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    style={{
                      backgroundColor: theme === 'dark' ? '#3b82f6' : '#d1d5db'
                    }}
                  >
                    <span
                      className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                      style={{
                        transform: theme === 'dark' ? 'translateX(1.5rem)' : 'translateX(0.25rem)'
                      }}
                    />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Preferência de Notificações
                </label>
                <select
                  name="preferenciaNotificações"
                  value={editMode ? editData.preferenciaNotificações : (profile.financialSettings?.preferenciaNotificações || 'texto')}
                  onChange={handleEditChange}
                  disabled={!editMode}
                  className={`w-full px-4 py-3 border rounded-lg text-gray-900 dark:text-white ${
                    editMode 
                      ? 'border-blue-500 bg-white dark:bg-gray-600' 
                      : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700'
                  }`}
                >
                  <option value="texto">Texto</option>
                  <option value="audio">Áudio</option>
                  <option value="nenhum">Nenhum</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Renda Mensal Total
                </label>
                <div className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-green-50 dark:bg-green-900/20 text-gray-900 dark:text-white">
                  <p className="text-lg font-semibold text-green-600 dark:text-green-400">
                    R$ {(profile.financialSettings?.rendaMensal || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Calculado automaticamente a partir das fontes de renda abaixo
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <div className="flex items-center gap-2">
                    <Target size={18} className="text-blue-600" />
                    Meta de Gastos Fixos (%)
                  </div>
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    name="metaGastosFixos"
                    min="30"
                    max="70"
                    value={editMode ? editData.metaGastosFixos : (profile.financialSettings?.metaGastosFixos || 50)}
                    onChange={handleEditChange}
                    disabled={!editMode}
                    className={`flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 ${!editMode && 'opacity-60'}`}
                  />
                  <span className="text-lg font-bold text-blue-600 min-w-[3rem] text-center">
                    {editMode ? editData.metaGastosFixos : (profile.financialSettings?.metaGastosFixos || 50)}%
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Porcentagem máxima da sua renda que deve ser usada com gastos fixos. Recomendado: 50%
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <DollarSign size={24} className="text-green-600" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Fontes de Renda</h2>
              </div>
              {!editingFontesRenda ? (
                <button
                  onClick={() => setEditingFontesRenda(true)}
                  className="flex items-center gap-2 px-4 py-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                >
                  <Edit3 size={18} />
                  Editar
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditingFontesRenda(false)}
                    className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <X size={18} />
                    Cancelar
                  </button>
                  <button
                    onClick={handleSaveFontesRenda}
                    disabled={savingFontesRenda}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    <Save size={18} />
                    {savingFontesRenda ? 'Salvando...' : 'Salvar'}
                  </button>
                </div>
              )}
            </div>
            
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Configure suas fontes de renda (salário, adiantamento, vales, etc.) para calcular automaticamente sua renda mensal e estimar suas entradas.
            </p>

            <div className="space-y-3">
              {fontesRenda.map((fonte) => {
                const IconComponent = iconMap[fonte.icon] || Wallet;
                return (
                  <div 
                    key={fonte.id} 
                    className={`p-4 rounded-lg border transition-all ${
                      fonte.enabled 
                        ? 'border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20' 
                        : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          fonte.enabled ? 'bg-green-100 dark:bg-green-900/40' : 'bg-gray-200 dark:bg-gray-700'
                        }`}>
                          <IconComponent size={20} className={fonte.enabled ? 'text-green-600' : 'text-gray-500'} />
                        </div>
                        <span className={`font-medium ${fonte.enabled ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                          {fonte.nome}
                        </span>
                      </div>
                      {editingFontesRenda && (
                        <button
                          onClick={() => handleFonteRendaToggle(fonte.id)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            fonte.enabled ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              fonte.enabled ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      )}
                    </div>
                    
                    {fonte.enabled && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                        <div>
                          <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Valor (R$)</label>
                          <input
                            type="number"
                            value={fonte.valor}
                            onChange={(e) => handleFonteRendaChange(fonte.id, 'valor', e.target.value)}
                            disabled={!editingFontesRenda}
                            placeholder="0,00"
                            className={`w-full px-3 py-2 border rounded-lg text-gray-900 dark:text-white ${
                              editingFontesRenda 
                                ? 'border-green-400 bg-white dark:bg-gray-600' 
                                : 'border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700'
                            }`}
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Dia do recebimento</label>
                          <input
                            type="number"
                            min="1"
                            max="31"
                            value={fonte.dia}
                            onChange={(e) => handleFonteRendaChange(fonte.id, 'dia', e.target.value)}
                            disabled={!editingFontesRenda}
                            className={`w-full px-3 py-2 border rounded-lg text-gray-900 dark:text-white ${
                              editingFontesRenda 
                                ? 'border-green-400 bg-white dark:bg-gray-600' 
                                : 'border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700'
                            }`}
                          />
                        </div>
                        <div className="flex items-end">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={fonte.diaUtil}
                              onChange={(e) => handleFonteRendaChange(fonte.id, 'diaUtil', e.target.checked)}
                              disabled={!editingFontesRenda}
                              className="w-4 h-4 text-green-600 rounded"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Dia útil</span>
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <PushNotificationPrompt showAsCard={true} />

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Users size={24} className="text-purple-600" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Dependente</h2>
              </div>
              {dependents.length < 1 && (
                <button
                  onClick={() => setShowAddDependent(!showAddDependent)}
                  className="flex items-center gap-2 px-4 py-2 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors"
                >
                  <Plus size={18} />
                  Adicionar
                </button>
              )}
            </div>
            
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Adicione o telefone de 1 familiar para que ele também possa registrar gastos na sua conta pelo WhatsApp.
              {dependents.length >= 1 && <span className="block mt-1 text-purple-600 dark:text-purple-400">Limite de 1 dependente atingido.</span>}
            </p>

            {showAddDependent && (
              <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Novo Dependente</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Nome</label>
                    <input
                      type="text"
                      value={newDependent.nome}
                      onChange={(e) => setNewDependent(prev => ({ ...prev, nome: e.target.value }))}
                      placeholder="Ex: Maria"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-600 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Telefone (WhatsApp)</label>
                    <input
                      type="tel"
                      value={newDependent.telefone}
                      onChange={(e) => setNewDependent(prev => ({ ...prev, telefone: e.target.value }))}
                      placeholder="Ex: 11999998888"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-600 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleAddDependent}
                      disabled={addingDependent}
                      className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
                    >
                      {addingDependent ? 'Adicionando...' : 'Adicionar'}
                    </button>
                    <button
                      onClick={() => {
                        setShowAddDependent(false);
                        setNewDependent({ nome: '', telefone: '' });
                      }}
                      className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </div>
            )}

            {dependentsLoading ? (
              <div className="text-center py-4 text-gray-500">Carregando...</div>
            ) : dependents.length === 0 ? (
              <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                <Users size={40} className="mx-auto mb-2 opacity-50" />
                <p>Nenhum dependente cadastrado</p>
                <p className="text-xs mt-1">Clique em "Adicionar" para cadastrar</p>
              </div>
            ) : (
              <div className="space-y-3">
                {dependents.map((dep) => (
                  <div key={dep.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center">
                        <User size={20} className="text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{dep.nome}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <Phone size={12} />
                          {formatPhoneNumber(dep.telefone)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        dep.status === 'ativo' 
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' 
                          : 'bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-400'
                      }`}>
                        {dep.status === 'ativo' ? 'Ativo' : 'Inativo'}
                      </span>
                      <button
                        onClick={() => handleRemoveDependent(dep.id)}
                        disabled={removingDependentId === dep.id}
                        className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                        title="Remover dependente"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Ações da Conta</h2>

            <div className="space-y-4">
              <button
                onClick={handleOpenWhatsApp}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <MessageCircle size={20} />
                Ir para o WhatsApp
              </button>

              <button
                onClick={handleExportData}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
              >
                <Download size={20} />
                Exportar Dados (.csv)
              </button>

              <button
                onClick={() => logout()}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Sair da Conta
              </button>

              <button
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 size={20} />
                {deleting ? 'Excluindo...' : 'Deletar Conta'}
              </button>
            </div>
          </div>
        </div>
      </main>

      <MobileNav />
    </div>
  );
}
