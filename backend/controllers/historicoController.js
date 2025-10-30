const { executeQuery } = require('../config/database');

const getHistoricoByEquipamento = async (req, res) => {
  try {
    const { numero_serie } = req.params;

    const query = `
      SELECT ha.*, us.nome as unidade_nome
      FROM historico_alocacao ha
      JOIN unidade_sanitaria us ON ha.codigo_unidade = us.codigo_unidade
      WHERE ha.num_serie_equipamento = :numero_serie
      ORDER BY ha.data_inicio DESC
    `;

    const result = await executeQuery(query, { numero_serie });
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao buscar histórico' });
  }
};

module.exports = {
  getHistoricoByEquipamento
};