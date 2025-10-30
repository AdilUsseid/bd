const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// ✅ CORRIGIDO - Agora é uma função válida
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
    console.error('Erro ao buscar medições:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar medições' });
  }
};

// ✅ CORRIGIDO - Agora é uma função válida  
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
    console.error('Erro ao criar medição:', error);
    res.status(500).json({ success: false, message: 'Erro ao registar medição' });
  }
};

// ✅ CORRIGIDO - Rotas com funções válidas
router.get('/estado/:id_estado', authenticateToken, getMedicoesByEstado);
router.post('/', authenticateToken, createMedicao);

module.exports = router;