const { executeQuery } = require('../utils/database');

const Fornecedor = {
  async findAll() {
    const query = `
      SELECT * FROM fornecedor 
      WHERE ativo = 'S'
      ORDER BY nome_empresa
    `;
    const result = await executeQuery(query);
    return result.rows;
  }
};

module.exports = Fornecedor;