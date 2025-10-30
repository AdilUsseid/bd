// routes/diagnostic.js
const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/database');

// ✅ Rota para diagnosticar a tabela
router.get('/diagnosticar-tabela', async (req, res) => {
  try {
    console.log('🔍 Diagnosticando estrutura da tabela equipamento_medico...');

    // 1. Verificar estrutura da tabela
    const estruturaQuery = `
      SELECT column_name, data_type, nullable, data_default
      FROM user_tab_columns 
      WHERE table_name = 'EQUIPAMENTO_MEDICO'
      ORDER BY column_id
    `;

    // 2. Verificar constraints
    const constraintsQuery = `
      SELECT constraint_name, constraint_type, search_condition
      FROM user_constraints 
      WHERE table_name = 'EQUIPAMENTO_MEDICO'
    `;

    const estrutura = await executeQuery(estruturaQuery);
    const constraints = await executeQuery(constraintsQuery);

    res.json({
      success: true,
      data: {
        estrutura: estrutura.rows,
        constraints: constraints.rows
      }
    });

  } catch (error) {
    console.error('❌ Erro no diagnóstico:', error);
    res.status(500).json({
      success: false,
      message: 'Erro no diagnóstico',
      error: error.message
    });
  }
});

module.exports = router;