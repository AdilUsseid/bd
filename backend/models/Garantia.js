const { executeQuery } = require('../utils/database');

const Garantia = {
  async findByEquipamento(num_serie_equipamento) {
    const query = `
      SELECT g.*, em.marca, em.modelo
      FROM garantia g
      JOIN equipamento_medico em ON g.num_serie_equipamento = em.numero_serie
      WHERE g.num_serie_equipamento = :num_serie_equipamento
      ORDER BY g.data_fim DESC
    `;
    const result = await executeQuery(query, { num_serie_equipamento });
    return result.rows;
  }
};

module.exports = Garantia;