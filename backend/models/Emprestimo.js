const { executeQuery } = require('../utils/database');

const Emprestimo = {
  async findAll(filters = {}) {
    let whereConditions = ['1=1'];
    const binds = {};

    if (filters.status) {
      whereConditions.push('e.status_emprestimo = :status');
      binds.status = filters.status;
    }

    const whereClause = whereConditions.join(' AND ');
    const query = `
      SELECT e.*, 
             us.nome as unidade_solicitante_nome,
             uc.nome as unidade_cedente_nome,
             em.marca, em.modelo, em.tipo_equipamento
      FROM emprestimo e
      JOIN unidade_sanitaria us ON e.unidade_solicitante = us.codigo_unidade
      JOIN unidade_sanitaria uc ON e.unidade_cedente = uc.codigo_unidade
      JOIN equipamento_medico em ON e.num_serie_equipamento = em.numero_serie
      WHERE ${whereClause}
      ORDER BY e.data_criacao DESC
    `;

    const result = await executeQuery(query, binds);
    return result.rows;
  },

  async create(emprestimoData) {
    const query = `
      INSERT INTO emprestimo (
        id_emprestimo, num_serie_equipamento, unidade_solicitante, unidade_cedente,
        data_inicio_prev, data_fim_prev, responsavel_solicitacao,
        motivo_necessidade, condicoes_transporte
      ) VALUES (
        seq_emprestimo.NEXTVAL, :num_serie_equipamento, :unidade_solicitante, :unidade_cedente,
        TO_DATE(:data_inicio_prev, 'YYYY-MM-DD'), TO_DATE(:data_fim_prev, 'YYYY-MM-DD'), :responsavel_solicitacao,
        :motivo_necessidade, :condicoes_transporte
      )
    `;
    
    await executeQuery(query, emprestimoData);
    return true;
  }
};

module.exports = Emprestimo;