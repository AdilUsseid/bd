// backend/controllers/equipamentoController.js
const { executeQuery } = require('../config/database');

const getAllEquipamentos = async (req, res) => {
  try {
    const { page = 1, limit = 50, unidadeId, tipo, estado, marca } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = ['1=1'];
    const binds = { offset: parseInt(offset), limit: parseInt(limit) };

    if (unidadeId) {
      whereConditions.push('em.codigo_unidade_atual = :unidadeId');
      binds.unidadeId = parseInt(unidadeId);
    }

    if (tipo) {
      whereConditions.push('UPPER(em.tipo_equipamento) LIKE UPPER(:tipo)');
      binds.tipo = `%${tipo}%`;
    }

    if (marca) {
      whereConditions.push('UPPER(em.marca) LIKE UPPER(:marca)');
      binds.marca = `%${marca}%`;
    }

    const whereClause = whereConditions.join(' AND ');

    const countQuery = `
      SELECT COUNT(*) as total 
      FROM equipamento_medico em
      WHERE ${whereClause}
    `;

    const dataQuery = `
      SELECT 
        em.numero_serie,
        em.marca,
        em.modelo,
        em.tipo_equipamento,
        em.funcao_clinica,
        em.especificacoes_tecnicas,
        TO_CHAR(em.data_aquisicao, 'YYYY-MM-DD') as data_aquisicao,
        em.valor_compra,
        em.vida_util_esperada,
        em.origem,
        em.documentacao_tecnica,
        em.requisitos_instalacao,
        em.codigo_unidade_atual,
        us.nome as unidade_nome,
        'operacional' as estado_atual,
        TO_CHAR(SYSDATE, 'YYYY-MM-DD') as data_criacao
      FROM equipamento_medico em
      LEFT JOIN unidade_sanitaria us ON em.codigo_unidade_atual = us.codigo_unidade
      WHERE ${whereClause}
      ORDER BY em.numero_serie
      OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY
    `;

    console.log('📋 Executando query de equipamentos...');
    const countResult = await executeQuery(countQuery, binds);
    const dataResult = await executeQuery(dataQuery, binds);

    console.log(`✅ Encontrados ${dataResult.rows.length} equipamentos`);

    res.json({
      success: true,
      data: dataResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult.rows[0].TOTAL,
        pages: Math.ceil(countResult.rows[0].TOTAL / limit)
      }
    });
  } catch (error) {
    console.error('❌ Erro ao buscar equipamentos:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro ao buscar equipamentos',
      error: error.message 
    });
  }
};

module.exports = {
  getAllEquipamentos
};