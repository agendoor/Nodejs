import Link from 'next/link';

export default function TermosServico() {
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
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Termos de Serviço</h1>
        
        <div className="bg-white rounded-lg shadow-sm p-8 space-y-6">
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Aceitação dos Termos</h2>
            <p className="text-gray-700 leading-relaxed">
              Ao acessar e usar o Sistema Financeiro, você concorda em cumprir e estar vinculado a estes 
              Termos de Serviço. Se você não concordar com qualquer parte destes termos, não use nosso serviço.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Descrição do Serviço</h2>
            <p className="text-gray-700 leading-relaxed">
              O Sistema Financeiro é uma plataforma de gerenciamento financeiro pessoal que oferece:
            </p>
            <ul className="list-disc list-inside text-gray-700 mt-2 space-y-2">
              <li>Registro e categorização de transações financeiras</li>
              <li>Gerenciamento de múltiplas contas</li>
              <li>Relatórios e gráficos financeiros</li>
              <li>Notificações via WhatsApp</li>
              <li>Comandos por voz para operações financeiras</li>
              <li>Insights e dicas financeiras automatizadas</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. Requisitos de Conta</h2>
            <p className="text-gray-700 leading-relaxed">
              Para usar nosso serviço, você deve:
            </p>
            <ul className="list-disc list-inside text-gray-700 mt-2 space-y-2">
              <li>Ter pelo menos 18 anos de idade</li>
              <li>Fornecer informações verdadeiras, precisas e completas</li>
              <li>Manter a segurança de sua senha</li>
              <li>Notificar-nos imediatamente sobre qualquer uso não autorizado</li>
              <li>Ser responsável por todas as atividades em sua conta</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Uso Aceitável</h2>
            <p className="text-gray-700 leading-relaxed">
              Você concorda em NÃO:
            </p>
            <ul className="list-disc list-inside text-gray-700 mt-2 space-y-2">
              <li>Usar o serviço para atividades ilegais ou fraudulentas</li>
              <li>Tentar acessar contas de outros usuários</li>
              <li>Interferir com a segurança ou funcionamento do sistema</li>
              <li>Enviar spam ou conteúdo malicioso via WhatsApp</li>
              <li>Fazer engenharia reversa ou copiar nosso software</li>
              <li>Usar o serviço para violar direitos de propriedade intelectual</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Dados Financeiros</h2>
            <p className="text-gray-700 leading-relaxed">
              Você reconhece que:
            </p>
            <ul className="list-disc list-inside text-gray-700 mt-2 space-y-2">
              <li>É responsável pela precisão dos dados inseridos</li>
              <li>O sistema é uma ferramenta de gestão, não consultoria financeira</li>
              <li>Não nos responsabilizamos por decisões financeiras tomadas com base no sistema</li>
              <li>Deve manter backup de informações importantes</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Integração WhatsApp</h2>
            <p className="text-gray-700 leading-relaxed">
              Ao usar a integração com WhatsApp:
            </p>
            <ul className="list-disc list-inside text-gray-700 mt-2 space-y-2">
              <li>Você autoriza o envio de notificações e alertas</li>
              <li>Aceita que mensagens de áudio sejam transcritas para processamento</li>
              <li>Concorda com os termos de uso do WhatsApp Business</li>
              <li>Pode desativar as notificações a qualquer momento</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Propriedade Intelectual</h2>
            <p className="text-gray-700 leading-relaxed">
              Todo o conteúdo, design, código e funcionalidades do Sistema Financeiro são de nossa 
              propriedade exclusiva e estão protegidos por leis de direitos autorais e propriedade intelectual.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Limitação de Responsabilidade</h2>
            <p className="text-gray-700 leading-relaxed">
              O serviço é fornecido "como está". Não garantimos que:
            </p>
            <ul className="list-disc list-inside text-gray-700 mt-2 space-y-2">
              <li>O serviço será ininterrupto ou livre de erros</li>
              <li>Os resultados obtidos serão precisos ou confiáveis</li>
              <li>Defeitos serão corrigidos imediatamente</li>
            </ul>
            <p className="text-gray-700 mt-4">
              Não nos responsabilizamos por perdas diretas, indiretas, incidentais ou consequentes 
              resultantes do uso ou incapacidade de usar o serviço.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. Cancelamento e Suspensão</h2>
            <p className="text-gray-700 leading-relaxed">
              Reservamo-nos o direito de:
            </p>
            <ul className="list-disc list-inside text-gray-700 mt-2 space-y-2">
              <li>Suspender ou encerrar sua conta por violação destes termos</li>
              <li>Modificar ou descontinuar o serviço com aviso prévio</li>
              <li>Recusar serviço a qualquer pessoa por qualquer motivo legal</li>
            </ul>
            <p className="text-gray-700 mt-4">
              Você pode cancelar sua conta a qualquer momento através da página de{' '}
              <Link href="/exclusão-dados" className="text-blue-600 hover:underline">
                Exclusão de Dados
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">10. Modificações dos Termos</h2>
            <p className="text-gray-700 leading-relaxed">
              Podemos modificar estes termos a qualquer momento. Mudanças significativas serão 
              notificadas por e-mail ou WhatsApp. O uso continuado do serviço após as alterações 
              constitui aceitação dos novos termos.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">11. Lei Aplicável</h2>
            <p className="text-gray-700 leading-relaxed">
              Estes termos são regidos pelas leis brasileiras, incluindo a Lei Geral de Proteção 
              de Dados (LGPD - Lei nº 13.709/2018) e o Marco Civil da Internet (Lei nº 12.965/2014).
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">12. Contato</h2>
            <p className="text-gray-700 leading-relaxed">
              Para questões sobre estes termos, entre em contato através do aplicativo ou via WhatsApp.
            </p>
          </section>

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
