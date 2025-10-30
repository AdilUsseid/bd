const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/database');

// Rota de teste simples para equipamentos
router.get('/equipamentos-teste', async (req, res) => {
  try {
    console.log('🔍 Testando busca simples de equipamentos...');
    
    const query = `
      SELECT numero_serie, marca, modelo
      FROM equipamento_medico
      WHERE ROWNUM <= 5
    `;
    
    console.log('📝 Executando query:', query);
    
    const result = await executeQuery(query);
    
    console.log('✅ Resultado:', result.rows);
    
    res.json({
      success: true,
      data: result.rows
    });
    
  } catch (error) {
    console.error('❌ Erro detalhado:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao buscar equipamentos',
      error: error.message,
      stack: error.stack
    });
  }
});

module.exports = router;