'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Logo from '@/components/Logo';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <nav className="bg-white shadow-sm fixed w-full z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center hover:opacity-80 transition-opacity">
              <Logo size="md" />
            </Link>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#problema" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">O Problema</a>
              <a href="#funcionalidades" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">Como Funciona</a>
              <a href="#planos" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">Planos</a>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/auth/login"
                className="text-gray-600 hover:text-gray-900 transition-colors font-medium hidden sm:block"
              >
                Entrar
              </Link>
              <Link
                href="/auth/register"
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-all font-semibold shadow-md hover:shadow-lg"
              >
                Comece Agora
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <section className="relative bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 pt-24 pb-20 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{backgroundImage: 'radial-gradient(circle at 25px 25px, rgba(255,255,255,0.2) 2px, transparent 0)', backgroundSize: '50px 50px'}}></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center bg-red-500/20 border border-red-500/30 rounded-full px-4 py-2 mb-6">
              <span className="text-red-400 font-medium text-sm">76% dos brasileiros não sabem para onde vai o dinheiro</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight mb-6">
              Descubra para onde vai seu dinheiro e 
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400"> mude sua vida financeira</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-300 mb-8 leading-relaxed">
              A organização financeira e o primeiro passo para <strong className="text-white">sair das dívidas, começar a investir e conquistar sua liberdade</strong>. 
              Com o MarcaAI, você controla tudo pelo WhatsApp em segundos.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Link
                href="/auth/register"
                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-10 py-4 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all font-bold text-lg shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/40 transform hover:-translate-y-1"
              >
                Começar Gratuitamente
              </Link>
              <a
                href="#funcionalidades"
                className="bg-white/10 backdrop-blur text-white px-10 py-4 rounded-xl hover:bg-white/20 transition-all font-semibold text-lg border border-white/20"
              >
                Ver como funciona
              </a>
            </div>

            <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-white mb-1">5seg</div>
                <div className="text-gray-400 text-sm">Para registrar gastos</div>
              </div>
              <div className="text-center border-x border-white/10">
                <div className="text-3xl md:text-4xl font-bold text-white mb-1">100%</div>
                <div className="text-gray-400 text-sm">Via WhatsApp</div>
              </div>
              <div className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-white mb-1">24h</div>
                <div className="text-gray-400 text-sm">Alertas em tempo real</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="problema" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-red-600 font-semibold text-sm uppercase tracking-wider">O Problema</span>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-4 mb-6">
              Por que o dinheiro some todo mês?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Você trabalha duro, mas no final do mês a conta não fecha. Isso acontece com milhoes de brasileiros.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            <div className="bg-white rounded-2xl p-6 shadow-lg border-l-4 border-red-500">
              <div className="text-4xl font-bold text-red-600 mb-2">76%</div>
              <p className="text-gray-700 font-medium">dos brasileiros não sabem exatamente quanto gastam por mês</p>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg border-l-4 border-orange-500">
              <div className="text-4xl font-bold text-orange-600 mb-2">65M</div>
              <p className="text-gray-700 font-medium">de pessoas estao endividadas no Brasil</p>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg border-l-4 border-yellow-500">
              <div className="text-4xl font-bold text-yellow-600 mb-2">83%</div>
              <p className="text-gray-700 font-medium">desistem de controlar gastos por falta de tempo</p>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg border-l-4 border-purple-500">
              <div className="text-4xl font-bold text-purple-600 mb-2">R$847</div>
              <p className="text-gray-700 font-medium">é a média de gastos "invisíveis" por mês</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 md:p-12 text-white text-center">
            <h3 className="text-2xl md:text-3xl font-bold mb-4">
              A verdade que ninguem te conta:
            </h3>
            <p className="text-xl md:text-2xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
              Você não precisa ganhar mais para ter dinheiro sobrando. 
              <strong className="text-white"> Você precisa saber para onde ele está indo.</strong>
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-green-600 font-semibold text-sm uppercase tracking-wider">A Solução</span>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-4 mb-6">
              Organização financeira muda vidas
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Quando você sabe exatamente para onde vai cada real, consegue tomar decisões melhores e construir o futuro que deseja.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-8 border border-green-100">
              <div className="w-16 h-16 bg-green-500 rounded-2xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Saia das dívidas</h3>
              <p className="text-gray-600 leading-relaxed">
                Identifique onde está gastando demais e redirecione esse dinheiro para quitar suas dívidas mais rápido.
              </p>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100">
              <div className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Comece a investir</h3>
              <p className="text-gray-600 leading-relaxed">
                Com sobra de dinheiro todo mês, você pode começar a investir e fazer seu dinheiro trabalhar para você.
              </p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 border border-purple-100">
              <div className="w-16 h-16 bg-purple-500 rounded-2xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Conquiste liberdade</h3>
              <p className="text-gray-600 leading-relaxed">
                Ter controle do seu dinheiro significa ter liberdade para fazer escolhas sem depender de ninguem.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="funcionalidades" className="py-20 bg-gradient-to-br from-green-600 to-emerald-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-green-200 font-semibold text-sm uppercase tracking-wider">Diferencial</span>
            <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6">
              Controle suas finanças pelo WhatsApp
            </h2>
            <p className="text-xl text-green-100 max-w-3xl mx-auto">
              Sem aplicativos complicados. Sem planilhas chatas. Apenas envie uma mensagem de texto ou áudio e pronto!
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">Mensagens de áudio</h3>
                  <p className="text-green-100">Fale naturalmente: "Gastei 50 reais no mercado" e o sistema registra tudo automaticamente.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">Mensagens de texto</h3>
                  <p className="text-green-100">Digite rapidamente seus gastos e receitas. Em 5 segundos esta registrado.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">Consultas instantâneas</h3>
                  <p className="text-green-100">Pergunte "quanto gastei essa semana?" e receba um resumo completo na hora.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">Alertas automáticos</h3>
                  <p className="text-green-100">Receba notificações quando estiver perto do limite de gastos em cada categoria.</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="bg-white rounded-3xl p-6 shadow-2xl max-w-sm mx-auto">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-lg">M</span>
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">MarcaAI</div>
                    <div className="text-sm text-green-600">Online</div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="bg-green-100 rounded-2xl rounded-tl-none p-4 max-w-[80%]">
                    <p className="text-gray-800 text-sm">Olá! Gastei 45 reais no almoco</p>
                  </div>
                  
                  <div className="bg-gray-100 rounded-2xl rounded-tr-none p-4 max-w-[80%] ml-auto">
                    <p className="text-gray-800 text-sm">Registrado! Gasto de R$ 45,00 em Alimentação. Você ja usou 68% do limite dessa categoria.</p>
                  </div>

                  <div className="bg-green-100 rounded-2xl rounded-tl-none p-4 max-w-[80%]">
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-4h2v2h-2zm0-2h2V7h-2z"/>
                      </svg>
                      <span className="text-gray-800 text-sm">Audio (0:03)</span>
                    </div>
                  </div>
                  
                  <div className="bg-gray-100 rounded-2xl rounded-tr-none p-4 max-w-[80%] ml-auto">
                    <p className="text-gray-800 text-sm">Entendi! Recebi seu salário de R$ 3.500,00. Seu saldo atual e R$ 2.847,00.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-blue-600 font-semibold text-sm uppercase tracking-wider">Controle Total</span>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-4 mb-6">
              Métricas e alertas inteligentes
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Defina quanto quer gastar em cada categoria e receba alertas antes de estourar o orçamento.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-gray-50 rounded-2xl p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Limite por categoria</h3>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium text-gray-700">Alimentação</span>
                    <span className="text-gray-600">R$ 680 / R$ 800</span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-yellow-500 rounded-full" style={{width: '85%'}}></div>
                  </div>
                  <p className="text-sm text-yellow-600 mt-1">Atenção: 85% do limite utilizado</p>
                </div>
                
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium text-gray-700">Transporte</span>
                    <span className="text-gray-600">R$ 320 / R$ 500</span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 rounded-full" style={{width: '64%'}}></div>
                  </div>
                  <p className="text-sm text-green-600 mt-1">Dentro do limite</p>
                </div>
                
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium text-gray-700">Lazer</span>
                    <span className="text-gray-600">R$ 450 / R$ 400</span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-red-500 rounded-full" style={{width: '100%'}}></div>
                  </div>
                  <p className="text-sm text-red-600 mt-1">Limite excedido em R$ 50</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-2xl p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Alertas que você recebe</h3>
              <div className="space-y-4">
                <div className="bg-white rounded-xl p-4 border-l-4 border-yellow-500 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Você usou 80% do limite de Alimentação</p>
                      <p className="text-sm text-gray-500">Restam R$ 120 para este mês</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-4 border-l-4 border-red-500 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Limite de Lazer excedido!</p>
                      <p className="text-sm text-gray-500">Você gastou R$ 50 além do planejado</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-4 border-l-4 border-green-500 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Parabéns! Meta de economia atingida</p>
                      <p className="text-sm text-gray-500">Você economizou R$ 500 este mês</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-indigo-600 font-semibold text-sm uppercase tracking-wider">Relatórios</span>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-4 mb-6">
              Consultas semanais, mensais e anuais
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Acompanhe sua evolução financeira com relatórios claros e objetivos. Veja exatamente para onde foi cada centavo.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-green-500 p-6 text-white">
                <h3 className="text-xl font-bold mb-1">Semanal</h3>
                <p className="text-green-100 text-sm">Acompanhamento rápido</p>
              </div>
              <div className="p-6">
                <ul className="space-y-3">
                  <li className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">Resumo de gastos da semana</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">Comparativo com semana anterior</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">Projeção para o mês</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-xl overflow-hidden transform scale-105 relative z-10">
              <div className="absolute top-0 right-0 bg-yellow-400 text-gray-900 text-xs font-bold px-3 py-1 rounded-bl-lg">POPULAR</div>
              <div className="bg-blue-600 p-6 text-white">
                <h3 className="text-xl font-bold mb-1">Mensal</h3>
                <p className="text-blue-100 text-sm">Visão completa do mês</p>
              </div>
              <div className="p-6">
                <ul className="space-y-3">
                  <li className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">Balanço completo receitas/despesas</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">Gráfico por categorias</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">Evolução do saldo</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">Maiores gastos do mês</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-purple-600 p-6 text-white">
                <h3 className="text-xl font-bold mb-1">Anual</h3>
                <p className="text-purple-100 text-sm">Evolução a longo prazo</p>
              </div>
              <div className="p-6">
                <ul className="space-y-3">
                  <li className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">Comparativo entre mêses</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">Patrimônio acumulado</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">Tendências de gastos</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-purple-300 font-semibold text-sm uppercase tracking-wider">Resultados Reais</span>
            <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6">
              Histórias de transformação
            </h2>
            <p className="text-xl text-purple-200 max-w-3xl mx-auto">
              Veja como a organização financeira mudou a vida de pessoas como você.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                  M
                </div>
                <div>
                  <div className="font-bold">Marcos Silva</div>
                  <div className="text-purple-300 text-sm">Empresário</div>
                </div>
              </div>
              <p className="text-purple-100 leading-relaxed mb-6">
                "Em 6 mêses consegui quitar R$ 15.000 em dívidas. Hoje tenho reserva de emergência e comecei a investir. Tudo começou quando vi para onde meu dinheiro estava indo."
              </p>
              <div className="flex items-center gap-2 text-green-400 font-semibold">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
                </svg>
                +R$ 15.000 economizados
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                  A
                </div>
                <div>
                  <div className="font-bold">Ana Costa</div>
                  <div className="text-purple-300 text-sm">Professora</div>
                </div>
              </div>
              <p className="text-purple-100 leading-relaxed mb-6">
                "Achava que precisava ganhar mais. Na verdade, precisava gastar melhor. Hoje sobram R$ 800 todo mês e ja estou planejando minha primeira viagem internacional."
              </p>
              <div className="flex items-center gap-2 text-green-400 font-semibold">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
                </svg>
                +R$ 800/mês sobrando
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                  R
                </div>
                <div>
                  <div className="font-bold">Ricardo Mendes</div>
                  <div className="text-purple-300 text-sm">Autônomo</div>
                </div>
              </div>
              <p className="text-purple-100 leading-relaxed mb-6">
                "Como autonomo, minha renda varia muito. O MarcaAI me ajudou a criar uma reserva para os meses mais fracos. Hoje tenho estabilidade mesmo ganhando igual."
              </p>
              <div className="flex items-center gap-2 text-green-400 font-semibold">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
                </svg>
                6 mêses de reserva
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="planos" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-green-600 font-semibold text-sm uppercase tracking-wider">Planos</span>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-4 mb-6">
              Invista em voce. Comece hoje.
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Por menos do que um café por dia, tenha controle total das suas finanças.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-gray-50 rounded-2xl p-8 border-2 border-gray-200">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Gratuito</h3>
              <p className="text-gray-600 mb-6">Para começar sua jornada</p>
              <div className="text-5xl font-bold text-gray-900 mb-8">R$ 0<span className="text-lg text-gray-500 font-normal">/mês</span></div>
              
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Até 50 transações/mês</span>
                </li>
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Registro via WhatsApp (texto)</span>
                </li>
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-700">Relatorio mensal básico</span>
                </li>
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-gray-300 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-400">Comandos de voz ilimitados</span>
                </li>
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-gray-300 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-400">Alertas inteligentes</span>
                </li>
              </ul>

              <Link
                href="/auth/register"
                className="w-full block text-center bg-gray-900 text-white px-6 py-4 rounded-xl hover:bg-gray-800 transition-all font-semibold"
              >
                Começar Grátis
              </Link>
            </div>

            <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-2xl p-8 text-white relative overflow-hidden">
              <div className="absolute top-4 right-4 bg-yellow-400 text-gray-900 text-xs font-bold px-3 py-1 rounded-full">
                MAIS POPULAR
              </div>
              
              <h3 className="text-2xl font-bold mb-2">Pro</h3>
              <p className="text-green-100 mb-6">Controle total das suas finanças</p>
              <div className="text-5xl font-bold mb-2">R$ 19,90<span className="text-lg text-green-200 font-normal">/mês</span></div>
              <p className="text-green-200 text-sm mb-8">Menos que um café por dia</p>
              
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-300 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Transacoes ilimitadas</span>
                </li>
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-300 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Comandos de voz ilimitados</span>
                </li>
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-300 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Alertas e metricas inteligentes</span>
                </li>
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-300 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Relatórios semanais, mensais e anuais</span>
                </li>
                <li className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-green-300 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Suporte prioritario</span>
                </li>
              </ul>

              <Link
                href="/auth/register"
                className="w-full block text-center bg-white text-green-700 px-6 py-4 rounded-xl hover:bg-gray-100 transition-all font-bold shadow-lg"
              >
                Começar 7 dias gratis
              </Link>
              <p className="text-center text-green-200 text-sm mt-4">Cancele quando quiser. Sem compromisso.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-br from-green-600 to-emerald-700 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Sua vida financeira pode mudar hoje
          </h2>
          <p className="text-xl text-green-100 mb-8 max-w-2xl mx-auto">
            Nao espere mais. Cada dia sem controle e mais dinheiro perdido. Comece agora e veja a diferenca em 30 dias.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link
              href="/auth/register"
              className="bg-white text-green-700 px-10 py-4 rounded-xl hover:bg-gray-100 transition-all font-bold text-lg shadow-lg"
            >
              Começar Gratuitamente
            </Link>
          </div>

          <div className="flex items-center justify-center gap-8 text-green-200">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Sem cartao de credito</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Comece em 2 minutos</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>100% via WhatsApp</span>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Duvidas Frequentes</h2>
            <p className="text-xl text-gray-600">Tudo que você precisa saber</p>
          </div>

          <div className="space-y-4">
            <details className="group bg-white rounded-xl p-6 cursor-pointer shadow-sm hover:shadow-md transition-shadow">
              <summary className="flex items-center justify-between font-semibold text-gray-900">
                <span>Como funciona o registro pelo WhatsApp?</span>
                <span className="text-2xl text-green-600 group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="text-gray-600 mt-4 leading-relaxed">
                E super simples! Você adiciona nosso numero no WhatsApp e envia mensagens de texto ou áudio. Por exemplo: "Gastei 50 reais no mercado" ou grave um áudio falando isso. O sistema entende automaticamente e registra a transacao.
              </p>
            </details>

            <details className="group bg-white rounded-xl p-6 cursor-pointer shadow-sm hover:shadow-md transition-shadow">
              <summary className="flex items-center justify-between font-semibold text-gray-900">
                <span>Meus dados financeiros estao seguros?</span>
                <span className="text-2xl text-green-600 group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="text-gray-600 mt-4 leading-relaxed">
                Sim! Usamos criptografia de ponta e seguimos todas as normas da LGPD. Seus dados nunca sao compartilhados com terceiros e você pode excluir tudo a qualquer momento.
              </p>
            </details>

            <details className="group bg-white rounded-xl p-6 cursor-pointer shadow-sm hover:shadow-md transition-shadow">
              <summary className="flex items-center justify-between font-semibold text-gray-900">
                <span>Posso usar sem WhatsApp?</span>
                <span className="text-2xl text-green-600 group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="text-gray-600 mt-4 leading-relaxed">
                Sim! Temos tambem um painel web completo onde você pode registrar transações, ver relatórios e configurar suas metas. O WhatsApp e apenas uma opcao conveniente para registro rápido.
              </p>
            </details>

            <details className="group bg-white rounded-xl p-6 cursor-pointer shadow-sm hover:shadow-md transition-shadow">
              <summary className="flex items-center justify-between font-semibold text-gray-900">
                <span>Como funciona o teste gratis do plano Pro?</span>
                <span className="text-2xl text-green-600 group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="text-gray-600 mt-4 leading-relaxed">
                Você tem 7 dias com acesso completo a todas as funcionalidades do plano Pro, sem precisar de cartao de credito. Apos esse periodo, você escolhe se quer continuar (R$ 19,90/mês) ou usar o plano gratuito.
              </p>
            </details>

            <details className="group bg-white rounded-xl p-6 cursor-pointer shadow-sm hover:shadow-md transition-shadow">
              <summary className="flex items-center justify-between font-semibold text-gray-900">
                <span>Posso cancelar a qualquer momento?</span>
                <span className="text-2xl text-green-600 group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="text-gray-600 mt-4 leading-relaxed">
                Sim, sem burocracia! Você pode cancelar quando quiser direto pelo painel. Nao cobramos multa ou taxa de cancelamento. Seus dados ficam disponiveis por 30 dias apos o cancelamento.
              </p>
            </details>
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div className="col-span-2">
              <img 
                src="/images/logo-marcaai.svg" 
                alt="MarcaAI" 
                className="h-10 w-auto mb-4 brightness-0 invert"
              />
              <p className="text-gray-400 max-w-md">
                Transformando a forma como você controla seu dinheiro. Organização financeira simples, rapida e eficiente pelo WhatsApp.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2">
                <li>
                  <Link href="/politica-privacidade" className="text-gray-400 hover:text-white transition-colors">
                    Politica de Privacidade
                  </Link>
                </li>
                <li>
                  <Link href="/termos-servico" className="text-gray-400 hover:text-white transition-colors">
                    Termos de Servico
                  </Link>
                </li>
                <li>
                  <Link href="/exclusao-dados" className="text-gray-400 hover:text-white transition-colors">
                    Exclusao de Dados
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Acesso</h4>
              <ul className="space-y-2">
                <li>
                  <Link href="/auth/login" className="text-gray-400 hover:text-white transition-colors">
                    Entrar
                  </Link>
                </li>
                <li>
                  <Link href="/auth/register" className="text-gray-400 hover:text-white transition-colors">
                    Criar Conta
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-gray-800 text-center text-gray-400">
            <p>2025 MarcaAI. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
