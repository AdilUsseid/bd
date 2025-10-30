const { executeQuery } = require('../utils/database');

const Foto = {
  async findByEstado(id_estado) {
    const query = `
      SELECT * FROM registro_fotografico 
      WHERE id_estado = :id_estado
      ORDER BY data_hora_foto
    `;
    const result = await executeQuery(query, { id_estado });
    return result.rows;
  }
};

module.exports = Foto;