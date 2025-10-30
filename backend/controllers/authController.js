const { generateToken, comparePassword } = require('../config/auth');
const { executeQuery } = require('../config/database');

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    console.log('🔐 Tentativa de login:', { username });

    if (!username || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username e password são obrigatórios' 
      });
    }

    // ✅ QUERY CORRIGIDA - usando a estrutura real da sua tabela
    const userQuery = `
      SELECT 
        id_usuario as id,
        username, 
        senha as senha_hash,
        tipo_usuario as role,
        nome_completo as nome,
        email,
        codigo_unidade as unidade_id,
        status
      FROM usuarios 
      WHERE username = :username 
      AND status = 'ATIVO'
    `;

    console.log('📋 Executando query de login...');
    const userResult = await executeQuery(userQuery, { username });
    
    if (userResult.rows.length === 0) {
      console.log('❌ Usuário não encontrado:', username);
      return res.status(401).json({ 
        success: false, 
        message: 'Credenciais inválidas' 
      });
    }

    const user = userResult.rows[0];
    console.log('✅ Usuário encontrado:', user.USERNAME);

    // 🔐 VERIFICAÇÃO DE PASSWORD - comparação direta (texto simples)
    const isPasswordValid = await comparePassword(password, user.SENHA_HASH);

    if (!isPasswordValid) {
      console.log('❌ Password inválida para:', username);
      return res.status(401).json({ 
        success: false, 
        message: 'Credenciais inválidas' 
      });
    }

    console.log('✅ Password válida');

    // Atualizar último login
    try {
      await executeQuery(
        'UPDATE usuarios SET ultimo_login = SYSDATE WHERE id_usuario = :id',
        { id: user.ID }
      );
    } catch (updateError) {
      console.log('⚠️ Aviso: Não foi possível atualizar último login');
    }

    // Gerar token JWT
    const tokenPayload = {
      userId: user.ID,
      username: user.USERNAME,
      role: user.ROLE,
      nome: user.NOME,
      unidadeId: user.UNIDADE_ID
    };

    const token = generateToken(tokenPayload);

    // Dados completos do usuário
    const userData = {
      id: user.ID,
      username: user.USERNAME,
      nome: user.NOME,
      email: user.EMAIL,
      role: user.ROLE,
      unidadeId: user.UNIDADE_ID
    };

    console.log('✅ Login bem-sucedido:', user.USERNAME);
    console.log('🔑 Token gerado com expiração de 24 horas');
    
    res.json({
      success: true,
      message: 'Login realizado com sucesso',
      data: { 
        user: userData, 
        token: token 
      }
    });

  } catch (error) {
    console.error('💥 Erro no login:', error.message);
    res.status(500).json({ 
      success: false, 
      message: 'Erro no servidor',
      error: error.message 
    });
  }
};

const getMe = async (req, res) => {
  try {
    const userQuery = `
      SELECT 
        id_usuario as id,
        username, 
        tipo_usuario as role,
        nome_completo as nome,
        email,
        codigo_unidade as unidade_id
      FROM usuarios 
      WHERE id_usuario = :userId
    `;

    const userResult = await executeQuery(userQuery, { userId: req.user.userId });
    
    if (userResult.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Usuário não encontrado' 
      });
    }

    const user = userResult.rows[0];
    const userData = {
      id: user.ID,
      username: user.USERNAME,
      nome: user.NOME,
      email: user.EMAIL,
      role: user.ROLE,
      unidadeId: user.UNIDADE_ID
    };

    res.json({ 
      success: true, 
      data: userData 
    });
  } catch (error) {
    console.error('Erro em /me:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro no servidor' 
    });
  }
};

module.exports = { login, getMe };