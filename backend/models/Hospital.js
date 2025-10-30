const { executeQuery } = require('../utils/database');

const Hospital = {
  async findAll() {
    const query = `
      SELECT h.*, us.nome, us.localizacao_geografica, us.provincia
      FROM hospital h
      JOIN unidade_sanitaria us ON h.codigo_unidade = us.codigo_unidade
      WHERE us.ativo = 'S'
      ORDER BY us.nome
    `;
    const result = await executeQuery(query);
    return result.rows;
  }
};

module.exports = Hospital;