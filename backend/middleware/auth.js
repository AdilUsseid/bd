const { verifyToken } = require('../config/auth');
const { executeQuery } = require('../config/database');

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    console.log('🔐 Verificando token...');
    console.log('📨 Authorization header:', authHeader ? 'Present' : 'Missing');
    console.log('🔑 Token:', token ? token.substring(0, 20) + '...' : 'Missing');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token de acesso requerido'
      });
    }

    // ✅ CORREÇÃO: Verificação melhorada com tratamento de erro
    const decoded = verifyToken(token);
    console.log('✅ Token decodificado:', decoded);
    
    // ✅ QUERY CORRIGIDA - usando a estrutura real da sua tabela USUARIOS
    const userQuery = `
      SELECT 
        id_usuario as id,
        username, 
        senha,
        tipo_usuario as role,
        nome_completo as nome,
        email,
        codigo_unidade as unidade_id,
        status
      FROM usuarios 
      WHERE id_usuario = :userId
      AND status = 'ATIVO'
    `;
    
    const userResult = await executeQuery(userQuery, { userId: decoded.userId });
    
    if (userResult.rows.length === 0) {
      console.log('❌ Usuário não encontrado no banco');
      return res.status(403).json({
        success: false,
        message: 'Usuário não encontrado ou inativo'
      });
    }

    const user = userResult.rows[0];
    
    req.user = {
      userId: user.ID,
      username: user.USERNAME,
      role: user.ROLE,
      nome: user.NOME,
      unidadeId: user.UNIDADE_ID
    };

    console.log('✅ Usuário autenticado:', req.user.username);
    next();
    
  } catch (error) {
    console.error('❌ Erro no middleware de autenticação:', error.message);
    return res.status(403).json({
      success: false,
      message: 'Token inválido ou expirado: ' + error.message
    });
  }
};

module.exports = { authenticateToken };