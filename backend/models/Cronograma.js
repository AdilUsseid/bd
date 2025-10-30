const { executeQuery } = require('../utils/database');

const Cronograma = {
  async findByEquipamento(num_serie_equipamento) {
    const query = `
      SELECT cm.*, em.marca, em.modelo
      FROM cronograma_manutencao cm
      JOIN equipamento_medico em ON cm.num_serie_equipamento = em.numero_serie
      WHERE cm.num_serie_equipamento = :num_serie_equipamento
      ORDER BY cm.proxima_execucao
    `;
    const result = await executeQuery(query, { num_serie_equipamento });
    return result.rows;
  }
};

module.exports = Cronograma;