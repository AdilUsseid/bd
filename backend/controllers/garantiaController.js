const { executeQuery } = require('../config/database');

const getGarantiasByEquipamento = async (req, res) => {
  try {
    const { numero_serie } = req.params;

    const query = `
      SELECT g.*, em.marca, em.modelo
      FROM garantia g
      JOIN equipamento_medico em ON g.num_serie_equipamento = em.numero_serie
      WHERE g.num_serie_equipamento = :numero_serie
      ORDER BY g.data_fim DESC
    `;

    const result = await executeQuery(query, { numero_serie });
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao buscar garantias' });
  }
};

const createGarantia = async (req, res) => {
  try {
    const {
      num_serie_equipamento, data_inicio, data_fim, cobertura_especifica,
      exclusoes, procedimento_acionamento, contacto_garantidor
    } = req.body;

    const query = `
      INSERT INTO garantia (
        id_garantia, num_serie_equipamento, data_inicio, data_fim, cobertura_especifica,
        exclusoes, procedimento_acionamento, contacto_garantidor
      ) VALUES (
        seq_garantia.NEXTVAL, :num_serie_equipamento, TO_DATE(:data_inicio, 'YYYY-MM-DD'), 
        TO_DATE(:data_fim, 'YYYY-MM-DD'), :cobertura_especifica, :exclusoes, 
        :procedimento_acionamento, :contacto_garantidor
      )
    `;

    await executeQuery(query, {
      num_serie_equipamento, data_inicio, data_fim, cobertura_especifica,
      exclusoes, procedimento_acionamento, contacto_garantidor
    });

    res.status(201).json({ success: true, message: 'Garantia criada com sucesso' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao criar garantia' });
  }
};

module.exports = {
  getGarantiasByEquipamento,
  createGarantia
};