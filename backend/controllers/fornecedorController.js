const { executeQuery } = require('../config/database');

const getAllFornecedores = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    const query = `
      SELECT * FROM fornecedor 
      WHERE ativo = 'S'
      ORDER BY nome_empresa
      OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY
    `;

    const result = await executeQuery(query, { offset, limit });
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao buscar fornecedores' });
  }
};

const createFornecedor = async (req, res) => {
  try {
    const {
      nome_empresa, nuit, especialidade_tecnica, contactos, classificacao_desempenho
    } = req.body;

    const query = `
      INSERT INTO fornecedor (
        id_fornecedor, nome_empresa, nuit, especialidade_tecnica, contactos, classificacao_desempenho
      ) VALUES (
        seq_fornecedor.NEXTVAL, :nome_empresa, :nuit, :especialidade_tecnica, :contactos, :classificacao_desempenho
      )
    `;

    await executeQuery(query, {
      nome_empresa, nuit, especialidade_tecnica, contactos, classificacao_desempenho
    });

    res.status(201).json({ success: true, message: 'Fornecedor criado com sucesso' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao criar fornecedor' });
  }
};

module.exports = {
  getAllFornecedores,
  createFornecedor
};