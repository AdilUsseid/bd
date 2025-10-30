const { executeQuery } = require('../utils/database');

const Posto = {
  async findAll() {
    const query = `
      SELECT p.*, us.nome, us.localizacao_geografica, us.provincia
      FROM posto_saude p
      JOIN unidade_sanitaria us ON p.codigo_unidade = us.codigo_unidade
      WHERE us.ativo = 'S'
      ORDER BY us.nome
    `;
    const result = await executeQuery(query);
    return result.rows;
  }
};

module.exports = Posto;