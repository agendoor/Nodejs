require('dotenv').config();

console.log('📋 Configuração WhatsApp Meta Cloud API\n');
console.log('═══════════════════════════════════════════════════════════════\n');

console.log('✅ Credenciais Configuradas:');
console.log(`   • WHATSAPP_ACCESS_TOKEN: ${process.env.WHATSAPP_ACCESS_TOKEN ? '✓ Configurado' : '✗ Não encontrado'}`);
console.log(`   • WHATSAPP_PHONE_NUMBER_ID: ${process.env.WHATSAPP_PHONE_NUMBER_ID || '✗ Não encontrado'}`);
console.log(`   • WHATSAPP_TEST_NUMBER: ${process.env.WHATSAPP_TEST_NUMBER || '✗ Não encontrado'}`);
console.log();

console.log('📱 Informações da Configuração:');
console.log(`   • App ID: 1646385249577894`);
console.log(`   • Phone Number ID: ${process.env.WHATSAPP_PHONE_NUMBER_ID}`);
console.log(`   • Número de Teste: ${process.env.WHATSAPP_TEST_NUMBER}`);
console.log();

console.log('🔗 Links Importantes:');
console.log();
console.log('1️⃣  Meta App Dashboard:');
console.log('    https://developers.facebook.com/apps/1646385249577894/');
console.log();
console.log('2️⃣  WhatsApp API Setup (adicionar números de teste):');
console.log('    https://developers.facebook.com/apps/1646385249577894/whatsapp-business/wa-dev-console/');
console.log();
console.log('3️⃣  Gerenciar Números de Destinatários:');
console.log('    WhatsApp → API Setup → "Manage phone number list"');
console.log();

console.log('═══════════════════════════════════════════════════════════════\n');
console.log('⚠️  ATENÇÃO: Números de Destinatários\n');
console.log('Para receber mensagens do número de teste da Meta, você PRECISA:');
console.log();
console.log('1. Acessar o Meta App Dashboard');
console.log('2. Ir em WhatsApp → API Setup');
console.log('3. Clicar em "Manage phone number list" no campo "To"');
console.log('4. Adicionar o número: ' + process.env.WHATSAPP_TEST_NUMBER);
console.log('5. Verificar o número com o código enviado via WhatsApp');
console.log();
console.log('💡 Você pode adicionar até 5 números para testes');
console.log();
console.log('═══════════════════════════════════════════════════════════════\n');
