const { executeQuery } = require('../config/database');

const getCronogramasByEquipamento = async (req, res) => {
  try {
    const { numero_serie } = req.params;

    const query = `
      SELECT cm.*, em.marca, em.modelo
      FROM cronograma_manutencao cm
      JOIN equipamento_medico em ON cm.num_serie_equipamento = em.numero_serie
      WHERE cm.num_serie_equipamento = :numero_serie
      ORDER BY cm.proxima_execucao
    `;

    const result = await executeQuery(query, { numero_serie });
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao buscar cronogramas' });
  }
};

const createCronograma = async (req, res) => {
  try {
    const {
      num_serie_equipamento, tipo_manutencao, periodicidade_dias,
      ultima_execucao, proxima_execucao, recomendacao_fabricante
    } = req.body;

    const query = `
      INSERT INTO cronograma_manutencao (
        id_cronograma, num_serie_equipamento, tipo_manutencao, periodicidade_dias,
        ultima_execucao, proxima_execucao, recomendacao_fabricante
      ) VALUES (
        seq_cronograma.NEXTVAL, :num_serie_equipamento, :tipo_manutencao, :periodicidade_dias,
        TO_DATE(:ultima_execucao, 'YYYY-MM-DD'), TO_DATE(:proxima_execucao, 'YYYY-MM-DD'), :recomendacao_fabricante
      )
    `;

    await executeQuery(query, {
      num_serie_equipamento, tipo_manutencao, periodicidade_dias,
      ultima_execucao, proxima_execucao, recomendacao_fabricante
    });

    res.status(201).json({ success: true, message: 'Cronograma criado com sucesso' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao criar cronograma' });
  }
};

module.exports = {
  getCronogramasByEquipamento,
  createCronograma
};