const { db, isInitialized } = require('../config/firebase');

// Normaliza número de telefone removendo caracteres especiais e espaços
const normalizePhoneNumber = (phoneNumber) => {
  if (!phoneNumber) return '';
  return phoneNumber.replace(/\D/g, '');
};

// Gera todas as variações possíveis de um número de telefone
const generatePhoneVariations = (phoneNumber) => {
  const normalized = normalizePhoneNumber(phoneNumber);
  const variations = new Set();
  
  variations.add(normalized);
  
  // Se começa com 55 (Brasil), adiciona variações sem código de país
  if (normalized.startsWith('55')) {
    const withoutCountry = normalized.substring(2);
    variations.add(withoutCountry);
    
    // Se tem 11 dígitos (com DDD), tenta sem o 9 adicional
    if (withoutCountry.length === 11 && withoutCountry.charAt(2) === '9') {
      const withoutNine = withoutCountry.substring(0, 2) + withoutCountry.substring(3);
      variations.add(withoutNine);
    }
  }
  
  // Se não começa com 55, adiciona com código de país
  if (!normalized.startsWith('55')) {
    variations.add('55' + normalized);
  }
  
  // Se tem 10 dígitos (formato antigo), adiciona o 9
  if (normalized.length === 10) {
    const withNine = normalized.substring(0, 2) + '9' + normalized.substring(2);
    variations.add(withNine);
    variations.add('55' + withNine);
  }
  
  // Se tem 11 dígitos sem código de país
  if (normalized.length === 11 && !normalized.startsWith('55')) {
    variations.add('55' + normalized);
  }
  
  return Array.from(variations);
};

const whatsappPhoneService = {
  async getUserIdByPhoneNumber(phoneNumber) {
    try {
      if (!isInitialized()) {
        console.log('📱 [MOCK] Obtendo UID para telefone:', phoneNumber);
        return { uid: 'mock_user_default', tipo: 'titular', dependente: null };
      }

      const normalizedPhone = normalizePhoneNumber(phoneNumber);
      const variations = generatePhoneVariations(phoneNumber);
      
      console.log(`🔍 Procurando usuário por telefone: ${normalizedPhone}`);
      console.log(`🔍 Variações a buscar: ${variations.join(', ')}`);

      for (const variation of variations) {
        console.log(`🔍 Buscando por whatsappPhone = ${variation}...`);
        let snapshot = await db()
          .collection('users')
          .where('whatsappPhone', '==', variation)
          .limit(1)
          .get();

        if (!snapshot.empty) {
          const userId = snapshot.docs[0].id;
          const userData = snapshot.docs[0].data();
          console.log(`✅ Usuário titular encontrado para whatsappPhone ${variation}: ${userId}`);
          return { uid: userId, tipo: 'titular', dependente: null, nome: userData.nome };
        }
      }

      for (const variation of variations) {
        console.log(`🔍 Buscando por telefone = ${variation}...`);
        let snapshot = await db()
          .collection('users')
          .where('telefone', '==', variation)
          .limit(1)
          .get();

        if (!snapshot.empty) {
          const userId = snapshot.docs[0].id;
          const userData = snapshot.docs[0].data();
          console.log(`✅ Usuário titular encontrado para telefone ${variation}: ${userId}`);
          await db()
            .collection('users')
            .doc(userId)
            .update({ whatsappPhone: normalizedPhone });
          return { uid: userId, tipo: 'titular', dependente: null, nome: userData.nome };
        }
      }

      for (const variation of variations) {
        console.log(`🔍 Buscando por dependente com telefone = ${variation}...`);
        const usersSnapshot = await db().collection('users').get();
        
        for (const userDoc of usersSnapshot.docs) {
          const dependentesSnapshot = await db()
            .collection('users')
            .doc(userDoc.id)
            .collection('dependentes')
            .where('telefone', '==', variation)
            .where('status', '==', 'ativo')
            .limit(1)
            .get();
          
          if (!dependentesSnapshot.empty) {
            const dependente = dependentesSnapshot.docs[0];
            const dependenteData = dependente.data();
            console.log(`✅ Dependente encontrado: ${dependenteData.nome} (titular: ${userDoc.id})`);
            return {
              uid: userDoc.id,
              tipo: 'dependente',
              dependente: { id: dependente.id, ...dependenteData },
              nome: dependenteData.nome
            };
          }
        }
      }

      console.log(`⚠️ Nenhum usuário encontrado para telefone ${normalizedPhone}`);
      return null;
    } catch (error) {
      console.error('❌ Erro ao buscar usuário por telefone:', error);
      throw error;
    }
  },

  async linkPhoneNumberToUser(userId, phoneNumber) {
    try {
      if (!isInitialized()) {
        console.log(`📱 [MOCK] Vinculando telefone ${phoneNumber} ao usuário ${userId}`);
        return { success: true };
      }

      await db()
        .collection('users')
        .doc(userId)
        .update({ whatsappPhone: phoneNumber });

      console.log(`✅ Telefone ${phoneNumber} vinculado ao usuário ${userId}`);
      return { success: true };
    } catch (error) {
      console.error('❌ Erro ao vincular telefone:', error);
      throw error;
    }
  },

  async getOrCreateUserByPhone(phoneNumber) {
    try {
      const result = await this.getUserIdByPhoneNumber(phoneNumber);

      if (result) {
        return result;
      }

      console.log(`⚠️ Usuário não encontrado para telefone ${phoneNumber}`);
      return null;
    } catch (error) {
      console.error('❌ Erro ao buscar usuário:', error);
      throw error;
    }
  },

  normalizePhoneNumber
};

module.exports = whatsappPhoneService;
