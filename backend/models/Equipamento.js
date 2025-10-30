const { executeQuery } = require('../utils/database');

const Equipamento = {
  async findAll(filters = {}) {
    let whereConditions = ['1=1'];
    const binds = {};

    if (filters.unidadeId) {
      whereConditions.push('em.codigo_unidade_atual = :unidadeId');
      binds.unidadeId = filters.unidadeId;
    }

    if (filters.tipo) {
      whereConditions.push('em.tipo_equipamento = :tipo');
      binds.tipo = filters.tipo;
    }

    if (filters.estado) {
      whereConditions.push('em.estado_atual = :estado');
      binds.estado = filters.estado;
    }

    const whereClause = whereConditions.join(' AND ');
    const query = `
      SELECT em.*, us.nome as unidade_nome
      FROM equipamento_medico em
      LEFT JOIN unidade_sanitaria us ON em.codigo_unidade_atual = us.codigo_unidade
      WHERE ${whereClause}
      ORDER BY em.numero_serie
    `;

    const result = await executeQuery(query, binds);
    return result.rows;
  },

  async findByNumeroSerie(numero_serie) {
    const query = `
      SELECT em.*, us.nome as unidade_nome
      FROM equipamento_medico em
      LEFT JOIN unidade_sanitaria us ON em.codigo_unidade_atual = us.codigo_unidade
      WHERE em.numero_serie = :numero_serie
    `;
    const result = await executeQuery(query, { numero_serie });
    return result.rows[0] || null;
  },

  async create(equipamentoData) {
    const query = `
      INSERT INTO equipamento_medico (
        numero_serie, marca, modelo, tipo_equipamento, funcao_clinica,
        especificacoes_tecnicas, data_aquisicao, valor_compra, vida_util_esperada,
        origem, documentacao_tecnica, requisitos_instalacao, codigo_unidade_atual
      ) VALUES (
        :numero_serie, :marca, :modelo, :tipo_equipamento, :funcao_clinica,
        :especificacoes_tecnicas, TO_DATE(:data_aquisicao, 'YYYY-MM-DD'), :valor_compra, :vida_util_esperada,
        :origem, :documentacao_tecnica, :requisitos_instalacao, :codigo_unidade_atual
      )
    `;
    
    await executeQuery(query, equipamentoData);
    return true;
  }
};

module.exports = Equipamento;