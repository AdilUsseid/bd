const jwt = require('jsonwebtoken');

// 🔥 CORREÇÃO: Chave mais segura
const jwtConfig = {
  secret: 'sistema_gestao_equipamentos_medicos_mocambique_2025_seguranca_maxima',
  expiresIn: '24h'
};

function generateToken(payload) {
  try {
    return jwt.sign(payload, jwtConfig.secret, {
      expiresIn: jwtConfig.expiresIn
    });
  } catch (error) {
    console.error('❌ Erro ao gerar token:', error);
    throw error;
  }
}

function verifyToken(token) {
  try {
    return jwt.verify(token, jwtConfig.secret);
  } catch (error) {
    console.error('❌ Erro ao verificar token:', error.message);
    throw new Error('Token inválido ou expirado');
  }
}

// ✅ Funções de hash compatíveis
async function hashPassword(password) {
  return password; // Texto simples como está no banco
}

async function comparePassword(password, hash) {
  return password === hash; // Comparação direta
}

const roles = {
  ADMIN: 'admin',
  DIRECAO_PROVINCIAL: 'direcao_provincial', 
  GESTOR_UNIDADE: 'gestor_unidade',
  TECNICO_MANUTENCAO: 'tecnico_manutencao'
};

module.exports = {
  generateToken,
  verifyToken,
  hashPassword,
  comparePassword,
  roles,
  jwtConfig
};