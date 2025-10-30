const { executeQuery } = require('../utils/database');

const Historico = {
  async findByEquipamento(num_serie_equipamento) {
    const query = `
      SELECT ha.*, us.nome as unidade_nome
      FROM historico_alocacao ha
      JOIN unidade_sanitaria us ON ha.codigo_unidade = us.codigo_unidade
      WHERE ha.num_serie_equipamento = :num_serie_equipamento
      ORDER BY ha.data_inicio DESC
    `;
    const result = await executeQuery(query, { num_serie_equipamento });
    return result.rows;
  }
};

module.exports = Historico;