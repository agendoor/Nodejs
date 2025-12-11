import Link from 'next/link';

export default function PoliticaPrivacidade() {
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
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Política de Privacidade</h1>
        
        <div className="bg-white rounded-lg shadow-sm p-8 space-y-6">
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Informações que Coletamos</h2>
            <p className="text-gray-700 leading-relaxed">
              O Sistema Financeiro coleta informações que você nos fornece diretamente ao criar uma conta e usar nossos serviços, incluindo:
            </p>
            <ul className="list-disc list-inside text-gray-700 mt-2 space-y-2">
              <li>Nome, e-mail e informações de autenticação</li>
              <li>Dados de transações financeiras (descrição, valor, data, categoria)</li>
              <li>Informações de contas bancárias cadastradas</li>
              <li>Mensagens enviadas via WhatsApp para interação com o sistema</li>
              <li>Áudios transcritos para comandos financeiros (não armazenamos o áudio original)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Como Usamos suas Informações</h2>
            <p className="text-gray-700 leading-relaxed">
              Utilizamos suas informações para:
            </p>
            <ul className="list-disc list-inside text-gray-700 mt-2 space-y-2">
              <li>Fornecer e melhorar nossos serviços de gerenciamento financeiro</li>
              <li>Processar e armazenar suas transações financeiras</li>
              <li>Enviar notificações e alertas via WhatsApp</li>
              <li>Processar comandos de voz através da API Deepgram</li>
              <li>Gerar relatórios e insights financeiros personalizados</li>
              <li>Garantir a segurança e prevenir fraudes</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. Compartilhamento de Dados</h2>
            <p className="text-gray-700 leading-relaxed">
              Seus dados são compartilhados apenas com:
            </p>
            <ul className="list-disc list-inside text-gray-700 mt-2 space-y-2">
              <li><strong>Firebase:</strong> Para autenticação, armazenamento de dados e hospedagem</li>
              <li><strong>WhatsApp Business API (Meta):</strong> Para envio e recebimento de mensagens</li>
              <li><strong>Deepgram API:</strong> Para transcrição de comandos de voz (dados processados em tempo real, não armazenados)</li>
            </ul>
            <p className="text-gray-700 mt-4">
              <strong>Não vendemos seus dados pessoais a terceiros.</strong>
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Segurança dos Dados</h2>
            <p className="text-gray-700 leading-relaxed">
              Implementamos medidas de segurança para proteger suas informações:
            </p>
            <ul className="list-disc list-inside text-gray-700 mt-2 space-y-2">
              <li>Autenticação segura via Firebase Auth</li>
              <li>Criptografia de dados em trânsito (HTTPS/TLS)</li>
              <li>Armazenamento seguro no Firebase Firestore</li>
              <li>Tokens de acesso protegidos via Replit Secrets</li>
              <li>Logs sanitizados sem exposição de dados sensíveis</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Seus Direitos</h2>
            <p className="text-gray-700 leading-relaxed">
              Você tem o direito de:
            </p>
            <ul className="list-disc list-inside text-gray-700 mt-2 space-y-2">
              <li>Acessar seus dados pessoais</li>
              <li>Corrigir informações incorretas</li>
              <li>Solicitar a exclusão de sua conta e dados</li>
              <li>Exportar seus dados financeiros</li>
              <li>Revogar permissões de acesso</li>
            </ul>
            <p className="text-gray-700 mt-4">
              Para exercer seus direitos, acesse a página de{' '}
              <Link href="/exclusão-dados" className="text-blue-600 hover:underline">
                Exclusão de Dados
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Retenção de Dados</h2>
            <p className="text-gray-700 leading-relaxed">
              Mantemos seus dados enquanto sua conta estiver ativa. Após a solicitação de exclusão, 
              seus dados serão removidos em até 30 dias, exceto quando necessário para cumprimento de 
              obrigações legais.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. WhatsApp e Transcrição de Voz</h2>
            <p className="text-gray-700 leading-relaxed">
              Ao usar comandos de voz via WhatsApp:
            </p>
            <ul className="list-disc list-inside text-gray-700 mt-2 space-y-2">
              <li>Os áudios são enviados para a API Deepgram para transcrição</li>
              <li>Apenas o texto transcrito é processado e armazenado</li>
              <li>O áudio original não é armazenado em nossos servidores</li>
              <li>A transcrição é usada exclusivamente para processar comandos financeiros</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Alterações nesta Política</h2>
            <p className="text-gray-700 leading-relaxed">
              Podemos atualizar esta política periodicamente. Notificaremos você sobre mudanças 
              significativas por e-mail ou via WhatsApp.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. Contato</h2>
            <p className="text-gray-700 leading-relaxed">
              Para dúvidas sobre esta política de privacidade, entre em contato através do aplicativo 
              ou envie uma mensagem para nosso WhatsApp.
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
