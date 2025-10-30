const { executeQuery } = require('../utils/database');

const Medicao = {
  async findByEstado(id_estado) {
    const query = `
      SELECT * FROM medicao_desempenho 
      WHERE id_estado = :id_estado
      ORDER BY data_hora_medicao
    `;
    const result = await executeQuery(query, { id_estado });
    return result.rows;
  }
};

module.exports = Medicao;