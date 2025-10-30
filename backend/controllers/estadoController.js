const { executeQuery } = require('../config/database');

const getEstadosByEquipamento = async (req, res) => {
  try {
    const { numero_serie } = req.params;

    const query = `
      SELECT ec.*, em.marca, em.modelo
      FROM estado_conservacao ec
      JOIN equipamento_medico em ON ec.num_serie_equipamento = em.numero_serie
      WHERE ec.num_serie_equipamento = :numero_serie
      ORDER BY ec.data_avaliacao DESC
    `;

    const result = await executeQuery(query, { numero_serie });
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao buscar estados de conservação' });
  }
};

const createEstado = async (req, res) => {
  try {
    const {
      num_serie_equipamento, data_avaliacao, parecer_tecnico, classificacao_estado, tecnico_avaliador
    } = req.body;

    const query = `
      INSERT INTO estado_conservacao (
        id_estado, num_serie_equipamento, data_avaliacao, parecer_tecnico, classificacao_estado, tecnico_avaliador
      ) VALUES (
        seq_estado.NEXTVAL, :num_serie_equipamento, TO_DATE(:data_avaliacao, 'YYYY-MM-DD'), 
        :parecer_tecnico, :classificacao_estado, :tecnico_avaliador
      )
    `;

    await executeQuery(query, {
      num_serie_equipamento, data_avaliacao, parecer_tecnico, classificacao_estado, tecnico_avaliador
    });

    res.status(201).json({ success: true, message: 'Estado de conservação registado com sucesso' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao registar estado de conservação' });
  }
};

module.exports = {
  getEstadosByEquipamento,
  createEstado
};