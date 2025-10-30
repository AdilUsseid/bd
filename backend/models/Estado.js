const { executeQuery } = require('../utils/database');

const Estado = {
  async findByEquipamento(num_serie_equipamento) {
    const query = `
      SELECT ec.*, em.marca, em.modelo
      FROM estado_conservacao ec
      JOIN equipamento_medico em ON ec.num_serie_equipamento = em.numero_serie
      WHERE ec.num_serie_equipamento = :num_serie_equipamento
      ORDER BY ec.data_avaliacao DESC
    `;
    const result = await executeQuery(query, { num_serie_equipamento });
    return result.rows;
  }
};

module.exports = Estado;