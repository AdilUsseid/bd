// controllers/usuariosController.js
const { executeQuery } = require('../config/database');

const getAllUsuarios = async (req, res) => {
  try {
    const query = `
      SELECT 
        u.ID_USUARIO,
        u.USERNAME,
        u.TIPO_USUARIO,
        u.NOME_COMPLETO,
        u.EMAIL,
        u.CODIGO_UNIDADE,
        u.ESPECIALIDADE_TECNICA,
        u.NIVEL_APROVACAO,
        u.DATA_REGISTRO,
        u.STATUS,
        u.ULTIMO_LOGIN,
        u.PROVINCIA,
        us.NOME as UNIDADE_NOME
      FROM usuarios u
      LEFT JOIN unidade_sanitaria us ON u.CODIGO_UNIDADE = us.CODIGO_UNIDADE
      ORDER BY u.NOME_COMPLETO
    `;

    const result = await executeQuery(query);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Erro ao buscar usuários:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar usuários' });
  }
};

const createUsuario = async (req, res) => {
  try {
    const {
      username, senha, nome_completo, email, tipo_usuario,
      codigo_unidade, provincia
    } = req.body;

    const query = `
      INSERT INTO usuarios (
        ID_USUARIO, USERNAME, SENHA, TIPO_USUARIO, NOME_COMPLETO, 
        EMAIL, CODIGO_UNIDADE, PROVINCIA, DATA_REGISTRO, STATUS
      ) VALUES (
        SEQ_USUARIO.NEXTVAL, :username, :senha, :tipo_usuario, :nome_completo,
        :email, :codigo_unidade, :provincia, SYSDATE, :status
      )
    `;

    await executeQuery(query, {
      username, 
      senha, 
      tipo_usuario, 
      nome_completo,
      email, 
      codigo_unidade, 
      provincia,
      status: 'ATIVO'
    });

    res.status(201).json({ success: true, message: 'Usuário criado com sucesso' });
  } catch (error) {
    console.error('Erro ao criar usuário:', error);
    res.status(500).json({ success: false, message: 'Erro ao criar usuário' });
  }
};

const updateUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      nome_completo, email, tipo_usuario, codigo_unidade, provincia, status
    } = req.body;

    let query = `
      UPDATE usuarios SET
        NOME_COMPLETO = :nome_completo,
        EMAIL = :email,
        TIPO_USUARIO = :tipo_usuario,
        CODIGO_UNIDADE = :codigo_unidade,
        PROVINCIA = :provincia,
        STATUS = :status
    `;

    // Se senha foi fornecida, atualizar também
    if (req.body.senha) {
      query = query.replace('STATUS = :status', 'SENHA = :senha, STATUS = :status');
    }

    query += ' WHERE ID_USUARIO = :id';

    const params = {
      nome_completo, email, tipo_usuario, codigo_unidade, provincia, 
      status: status === 'S' ? 'ATIVO' : 'INATIVO', id
    };

    if (req.body.senha) {
      params.senha = req.body.senha;
    }

    await executeQuery(query, params);

    res.json({ success: true, message: 'Usuário atualizado com sucesso' });
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    res.status(500).json({ success: false, message: 'Erro ao atualizar usuário' });
  }
};

module.exports = {
  getAllUsuarios,
  createUsuario,
  updateUsuario
};