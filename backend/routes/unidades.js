const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// ✅ GET /api/unidades - Listar todas unidades
const getAllUnidades = async (req, res) => {
  try {
    console.log('🏥 Iniciando busca de unidades...');
    
    // Query simplificada para teste
    const query = `
      SELECT codigo_unidade, nome, tipo_unidade, provincia
      FROM unidade_sanitaria 
      WHERE ROWNUM <= 10
    `;

    console.log('📋 Query a ser executada:', query);
    
    const result = await executeQuery(query);

    console.log(`✅ Encontradas ${result.rows.length} unidades`);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('❌ Erro ao buscar unidades:', error);
    res.status(500).json({ success: false, message: 'Erro ao buscar unidades' });
  }
};

// ✅ ROTAS COMPLETAS
router.get('/', authenticateToken, getAllUnidades);

module.exports = router;