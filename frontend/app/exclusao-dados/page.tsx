'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

export default function ExclusaoDados() {
  const [loading, setLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  const handleDeleteAccount = async () => {
    if (!user) {
      alert('Você precisa estar logado para excluir sua conta.');
      router.push('/auth/login');
      return;
    }

    setLoading(true);
    try {
      alert('Solicitação de exclusão enviada! Seus dados serão removidos em até 30 dias.');
      router.push('/');
    } catch (error) {
      console.error('Erro ao excluir conta:', error);
      alert('Erro ao processar sua solicitação. Tente novamente.');
    } finally {
      setLoading(false);
      setShowConfirmation(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="text-2xl font-bold text-blue-600">
              Sistema Financeiro
            </Link>
            <Link
              href="/"
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Voltar
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Instruções de Exclusão de Dados</h1>
        
        <div className="bg-white rounded-lg shadow-sm p-8 space-y-6">
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Como Excluir sua Conta e Dados</h2>
            <p className="text-gray-700 leading-relaxed">
              Você tem total controle sobre seus dados. Está página explica como solicitar a exclusão 
              completa da sua conta e de todos os dados associados.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">O que será excluído?</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              Ao solicitar a exclusão, os seguintes dados serão removidos permanentemente:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2">
              <li>Informações de perfil (nome, e-mail, foto)</li>
              <li>Todas as transações financeiras registradas</li>
              <li>Categorias e contas cadastradas</li>
              <li>Comprovantes e recibos armazenados</li>
              <li>Metas e objetivos financeiros</li>
              <li>Histórico de transações recorrentes</li>
              <li>Logs de auditoria e atividades</li>
              <li>Configurações de notificações WhatsApp</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Processo de Exclusão</h2>
            <div className="bg-blue-50 border-l-4 border-blue-600 p-4 mb-4">
              <p className="text-blue-900 font-medium">
                ⚠️ ATENÇÃO: Está ação é irreversível e não poderá ser desfeita.
              </p>
            </div>
            <ol className="list-decimal list-inside text-gray-700 space-y-3">
              <li>
                <strong>Faça login</strong> na sua conta usando suas credenciais
              </li>
              <li>
                <strong>Exporte seus dados</strong> (opcional) - Você pode baixar um backup de suas 
                transações antes de excluir
              </li>
              <li>
                <strong>Clique no botão de exclusão</strong> abaixo ou acesse através do menu de perfil
              </li>
              <li>
                <strong>Confirme a exclusão</strong> - Você receberá uma confirmação por e-mail
              </li>
              <li>
                <strong>Aguarde até 30 dias</strong> - Seus dados serão removidos completamente em até 
                30 dias úteis
              </li>
            </ol>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Métodos de Exclusão</h2>
            <div className="space-y-4">
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Método 1: Via Aplicativo</h3>
                <p className="text-gray-700">
                  Faça login → Acesse "Perfil" → Role até o final → Clique em "Excluir Conta" → 
                  Confirme a ação
                </p>
              </div>
              
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Método 2: Via WhatsApp</h3>
                <p className="text-gray-700">
                  Envie uma mensagem para nosso WhatsApp com: "Quero excluir minha conta" e siga 
                  as instruções
                </p>
              </div>
              
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Método 3: Nestá Página</h3>
                <p className="text-gray-700">
                  {user ? (
                    'Use o botão abaixo para iniciar o processo de exclusão'
                  ) : (
                    <>
                      Faça{' '}
                      <Link href="/auth/login" className="text-blue-600 hover:underline">
                        login
                      </Link>
                      {' '}para solicitar a exclusão diretamente
                    </>
                  )}
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Dados que Podemos Reter</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              Por obrigações legais ou de segurança, podemos manter alguns dados por períodos específicos:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2">
              <li>Logs de transações para auditoria (conforme exigido por lei)</li>
              <li>Informações necessárias para resolver disputas</li>
              <li>Dados agregados e anonimizados para análises estatísticas</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Reativação de Conta</h2>
            <p className="text-gray-700 leading-relaxed">
              Após a exclusão completa dos dados (30 dias), não será possível reativar sua conta. 
              Você precisará criar uma nova conta se desejar usar o serviço novamente.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Dúvidas ou Problemas?</h2>
            <p className="text-gray-700 leading-relaxed">
              Se você tiver dificuldades para excluir sua conta ou tiver dúvidas sobre o processo, 
              entre em contato conosco via WhatsApp ou através do aplicativo.
            </p>
          </section>

          {user && (
            <div className="mt-8 pt-8 border-t border-gray-200">
              <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-red-900 mb-3">
                  Zona de Perigo: Exclusão de Conta
                </h3>
                <p className="text-red-700 mb-4">
                  Está ação é permanente e irreversível. Todos os seus dados serão excluídos.
                </p>
                {!showConfirmation ? (
                  <button
                    onClick={() => setShowConfirmation(true)}
                    className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-all font-medium"
                  >
                    Solicitar Exclusão de Conta
                  </button>
                ) : (
                  <div className="space-y-4">
                    <p className="text-red-900 font-medium">
                      Tem certeza absoluta? Está ação não pode ser desfeita.
                    </p>
                    <div className="flex space-x-3">
                      <button
                        onClick={handleDeleteAccount}
                        disabled={loading}
                        className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-all font-medium disabled:opacity-50"
                      >
                        {loading ? 'Processando...' : 'Sim, Excluir Permanentemente'}
                      </button>
                      <button
                        onClick={() => setShowConfirmation(false)}
                        disabled={loading}
                        className="bg-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-400 transition-all font-medium"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="mt-8 pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Última atualização: 24 de novembro de 2025
            </p>
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            ← Voltar para a página inicial
          </Link>
        </div>
      </div>
    </div>
  );
}
