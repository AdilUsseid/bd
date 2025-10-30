const { executeQuery } = require('../config/database');

const getRelatorioEquipamentos = async (req, res) => {
  try {
    const { provincia, tipo_unidade } = req.query;

    let whereConditions = ['1=1'];
    const binds = {};

    if (provincia) {
      whereConditions.push('us.provincia = :provincia');
      binds.provincia = provincia;
    }

    if (tipo_unidade) {
      whereConditions.push('us.tipo_unidade = :tipo_unidade');
      binds.tipo_unidade = tipo_unidade;
    }

    const whereClause = whereConditions.join(' AND ');

    const query = `
      SELECT 
        us.provincia,
        us.tipo_unidade,
        COUNT(em.numero_serie) as total_equipamentos,
        SUM(em.valor_compra) as valor_total,
        AVG(em.depreciacao_calculada) as depreciacao_media,
        COUNT(CASE WHEN em.estado_atual = 'Manutenção' THEN 1 END) as em_manutencao,
        COUNT(CASE WHEN em.estado_atual = 'Avariado' THEN 1 END) as avariados
      FROM equipamento_medico em
      JOIN unidade_sanitaria us ON em.codigo_unidade_atual = us.codigo_unidade
      WHERE ${whereClause}
      GROUP BY us.provincia, us.tipo_unidade
      ORDER BY us.provincia, us.tipo_unidade
    `;

    const result = await executeQuery(query, binds);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao gerar relatório' });
  }
};

const getRelatorioManutencoes = async (req, res) => {
  try {
    const { mes, ano } = req.query;

    const query = `
      SELECT 
        TO_CHAR(m.data_execucao, 'YYYY-MM') as mes,
        m.tipo_manutencao,
        COUNT(*) as total_manutencoes,
        SUM(m.custos_envolvidos) as custos_totais,
        AVG(m.custos_envolvidos) as custo_medio
      FROM manutencao m
      WHERE m.data_execucao IS NOT NULL
      ${mes ? 'AND EXTRACT(MONTH FROM m.data_execucao) = :mes' : ''}
      ${ano ? 'AND EXTRACT(YEAR FROM m.data_execucao) = :ano' : ''}
      GROUP BY TO_CHAR(m.data_execucao, 'YYYY-MM'), m.tipo_manutencao
      ORDER BY mes, m.tipo_manutencao
    `;

    const binds = {};
    if (mes) binds.mes = mes;
    if (ano) binds.ano = ano;

    const result = await executeQuery(query, binds);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao gerar relatório' });
  }
};

module.exports = {
  getRelatorioEquipamentos,
  getRelatorioManutencoes
};