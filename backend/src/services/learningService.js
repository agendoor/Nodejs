const dataLayer = require('./dataLayer');

const learningService = {
  async learnFromUserChoice(uid, originalText, selectedCategory, selectedSubcategory) {
    try {
      const words = this.extractSignificantWords(originalText);
      
      if (words.length === 0) {
        return;
      }
      
      for (const word of words) {
        const existingSynonym = await dataLayer.findSynonymByTerm(uid, word);
        
        if (existingSynonym) {
          if (existingSynonym.categoriaId === selectedCategory.id && 
              existingSynonym.subcategoriaId === selectedSubcategory?.id) {
            await dataLayer.incrementSynonymUsage(uid, existingSynonym.id);
          }
        } else {
          await dataLayer.createUserSynonym(uid, {
            termo: word,
            categoriaId: selectedCategory.id,
            categoriaNome: selectedCategory.name,
            subcategoriaId: selectedSubcategory?.id || null,
            subcategoriaNome: selectedSubcategory?.name || null
          });
        }
      }
      
      const mainWord = words[0];
      if (mainWord && mainWord.length > 3) {
        await dataLayer.createOrUpdateGlobalSynonym(
          mainWord,
          selectedCategory.id,
          selectedSubcategory?.id || null
        );
      }
      
      console.log(`📚 Aprendizado: "${originalText}" -> ${selectedCategory.name}/${selectedSubcategory?.name || 'geral'}`);
      
    } catch (error) {
      console.error('Erro no serviço de aprendizado:', error);
    }
  },

  extractSignificantWords(text) {
    const stopWords = new Set([
      'gastei', 'paguei', 'comprei', 'recebi', 'ganhei', 'dei', 'deu', 'foi', 'fui',
      'saiu', 'custou', 'ficou', 'valeu', 'hoje', 'ontem', 'anteontem',
      'reais', 'real', 'conto', 'pila', 'mango', 'pratas',
      'com', 'sem', 'para', 'pra', 'pro', 'pela', 'pelo', 'por', 'em', 'no', 'na',
      'de', 'do', 'da', 'dos', 'das', 'um', 'uma', 'uns', 'umas',
      'meu', 'minha', 'meus', 'minhas', 'seu', 'sua', 'seus', 'suas',
      'esse', 'essa', 'este', 'esta', 'aquele', 'aquela',
      'que', 'quem', 'qual', 'quando', 'onde', 'como', 'porque',
      'muito', 'pouco', 'mais', 'menos', 'bem', 'mal',
      'tem', 'tinha', 'tenho', 'tinha', 'ter', 'tive', 'teve',
      'foi', 'era', 'ser', 'estar', 'estou', 'estava',
      'dia', 'dias', 'mes', 'mês', 'meses', 'ano', 'anos', 'semana', 'semanas',
      'janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho',
      'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
    ]);

    const normalizedText = text.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/r\$\s*/g, '')
      .replace(/\d+([.,]\d+)?/g, '')
      .replace(/[^\w\s]/g, ' ');

    const words = normalizedText.split(/\s+/)
      .filter(word => word.length > 2 && !stopWords.has(word))
      .slice(0, 3);

    return words;
  },

  async findCategoryFromLearning(uid, text) {
    try {
      const userSynonyms = await dataLayer.getUserSynonyms(uid);
      
      const normalizedText = text.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

      for (const synonym of userSynonyms) {
        const normalizedTermo = (synonym.termo || '').toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        
        if (normalizedText.includes(normalizedTermo)) {
          console.log(`🎓 Categoria encontrada via aprendizado: ${synonym.categoriaNome} (termo: ${synonym.termo})`);
          
          await dataLayer.incrementSynonymUsage(uid, synonym.id);
          
          return {
            categoryId: synonym.categoriaId,
            categoryName: synonym.categoriaNome,
            subcategoryId: synonym.subcategoriaId,
            subcategoryName: synonym.subcategoriaNome,
            confidence: 90,
            matchType: 'user_learning',
            matchedTerm: synonym.termo
          };
        }
      }

      const globalSynonyms = await dataLayer.getGlobalSynonyms();
      
      for (const synonym of globalSynonyms) {
        const normalizedTermo = (synonym.termoNormalizado || '');
        
        if (normalizedText.includes(normalizedTermo) && synonym.usos >= 3) {
          console.log(`🌍 Categoria encontrada via aprendizado global: ${synonym.categoriaId} (termo: ${synonym.termo}, usos: ${synonym.usos})`);
          
          return {
            categoryId: synonym.categoriaId,
            subcategoryId: synonym.subcategoriaId,
            confidence: 70 + Math.min(synonym.usos, 20),
            matchType: 'global_learning',
            matchedTerm: synonym.termo
          };
        }
      }

      return null;
    } catch (error) {
      console.error('Erro ao buscar categoria via aprendizado:', error);
      return null;
    }
  },

  async getSuggestionsFromHistory(uid, text) {
    try {
      const userSynonyms = await dataLayer.getUserSynonyms(uid);
      
      if (userSynonyms.length === 0) {
        return [];
      }

      const normalizedText = text.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

      const suggestions = [];

      for (const synonym of userSynonyms) {
        const normalizedTermo = (synonym.termo || '').toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        
        if (normalizedText.includes(normalizedTermo) || normalizedTermo.includes(normalizedText)) {
          suggestions.push({
            categoryId: synonym.categoriaId,
            categoryName: synonym.categoriaNome,
            subcategoryId: synonym.subcategoriaId,
            subcategoryName: synonym.subcategoriaNome,
            relevance: synonym.usos || 1,
            matchedTerm: synonym.termo
          });
        }
      }

      return suggestions.sort((a, b) => b.relevance - a.relevance).slice(0, 5);
    } catch (error) {
      console.error('Erro ao buscar sugestões:', error);
      return [];
    }
  }
};

module.exports = learningService;
