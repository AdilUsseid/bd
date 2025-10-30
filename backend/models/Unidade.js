const { executeQuery } = require('../utils/database');

const Unidade = {
  async findAll(filters = {}) {
    let whereConditions = ["'ativo = 'S''"];
    const binds = {};

    if (filters.tipo) {
      whereConditions.push('tipo_unidade = :tipo');
      binds.tipo = filters.tipo;
    }

    if (filters.provincia) {
      whereConditions.push('provincia = :provincia');
      binds.provincia = filters.provincia;
    }

    const whereClause = whereConditions.join(' AND ');
    const query = `
      SELECT * FROM unidade_sanitaria 
      WHERE ${whereClause}
      ORDER BY nome
    `;

    const result = await executeQuery(query, binds);
    return result.rows;
  },

  async findById(codigo_unidade) {
    const query = 'SELECT * FROM unidade_sanitaria WHERE codigo_unidade = :codigo_unidade';
    const result = await executeQuery(query, { codigo_unidade });
    return result.rows[0] || null;
  }
};

module.exports = Unidade;