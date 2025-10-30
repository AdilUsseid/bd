const { executeQuery } = require('../utils/database');

const Centro = {
  async findAll() {
    const query = `
      SELECT c.*, us.nome, us.localizacao_geografica, us.provincia
      FROM centro_saude c
      JOIN unidade_sanitaria us ON c.codigo_unidade = us.codigo_unidade
      WHERE us.ativo = 'S'
      ORDER BY us.nome
    `;
    const result = await executeQuery(query);
    return result.rows;
  }
};

module.exports = Centro;