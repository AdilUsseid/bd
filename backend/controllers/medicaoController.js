const { executeQuery } = require('../config/database');

const getMedicoesByEstado = async (req, res) => {
  try {
    const { id_estado } = req.params;

    const query = `
      SELECT * FROM medicao_desempenho 
      WHERE id_estado = :id_estado
      ORDER BY data_hora_medicao
    `;

    const result = await executeQuery(query, { id_estado });
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao buscar medições' });
  }
};

const createMedicao = async (req, res) => {
  try {
    const { id_estado, tipo_medicao, valor_medicao, unidade_medida } = req.body;

    const query = `
      INSERT INTO medicao_desempenho (id_medicao, id_estado, tipo_medicao, valor_medicao, unidade_medida)
      VALUES (seq_medicao.NEXTVAL, :id_estado, :tipo_medicao, :valor_medicao, :unidade_medida)
    `;

    await executeQuery(query, { id_estado, tipo_medicao, valor_medicao, unidade_medida });

    res.status(201).json({ success: true, message: 'Medição registada com sucesso' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao registar medição' });
  }
};

module.exports = {
  getMedicoesByEstado,
  createMedicao
};