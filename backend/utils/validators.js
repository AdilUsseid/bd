// Validadores customizados
const validators = {
  // Validar NUIT moçambicano
  isValidNUIT(nuit) {
    if (!nuit) return false;
    
    // Formato: 9 dígitos
    const nuitRegex = /^\d{9}$/;
    if (!nuitRegex.test(nuit)) return false;
    
    // TODO: Implementar algoritmo de validação do NUIT se necessário
    return true;
  },

  // Validar número de telefone moçambicano
  isValidPhone(phone) {
    if (!phone) return false;
    
    // Formatos: +258 XX XXX XXXX ou 8X XXX XXXX
    const phoneRegex = /^(\+258\s?)?8[2-7]\s?\d{3}\s?\d{3,4}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  },

  // Validar email
  isValidEmail(email) {
    if (!email) return false;
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Validar data (não pode ser futura para aquisições)
  isValidDataAquisicao(data) {
    const dataAq = new Date(data);
    const hoje = new Date();
    return dataAq <= hoje;
  },

  // Validar valor monetário
  isValidMonetaryValue(valor) {
    return !isNaN(valor) && valor >= 0;
  },

  // Validar que equipamento não está em manutenção
  async isEquipamentoDisponivel(numero_serie) {
    // Esta função precisaria aceder à base de dados
    // Retornando true por enquanto - implementar conforme necessidade
    return true;
  }
};

module.exports = validators;