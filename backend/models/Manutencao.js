const { executeQuery } = require('../utils/database');

const Manutencao = {
  async findAll(filters = {}) {
    let whereConditions = ['1=1'];
    const binds = {};

    if (filters.num_serie_equipamento) {
      whereConditions.push('m.num_serie_equipamento = :num_serie_equipamento');
      binds.num_serie_equipamento = filters.num_serie_equipamento;
    }

    if (filters.status) {
      whereConditions.push('m.status_manutencao = :status');
      binds.status = filters.status;
    }

    const whereClause = whereConditions.join(' AND ');
    const query = `
      SELECT m.*, em.marca, em.modelo, em.tipo_equipamento
      FROM manutencao m
      JOIN equipamento_medico em ON m.num_serie_equipamento = em.numero_serie
      WHERE ${whereClause}
      ORDER BY m.data_programada DESC
    `;

    const result = await executeQuery(query, binds);
    return result.rows;
  },

  async create(manutencaoData) {
    const query = `
      INSERT INTO manutencao (
        id_manutencao, num_serie_equipamento, tipo_manutencao, data_programada,
        tecnico_responsavel, descricao_servico
      ) VALUES (
        seq_manutencao.NEXTVAL, :num_serie_equipamento, :tipo_manutencao, 
        TO_DATE(:data_programada, 'YYYY-MM-DD'), :tecnico_responsavel, :descricao_servico
      )
    `;
    
    await executeQuery(query, manutencaoData);
    return true;
  }
};

module.exports = Manutencao;