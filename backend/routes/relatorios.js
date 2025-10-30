const express = require('express');
const router = express.Router();
const {
  getRelatorioEquipamentos,
  getRelatorioManutencoes
} = require('../controllers/relatorioController');
const { authenticateToken } = require('../middleware/auth');

router.get('/equipamentos', authenticateToken, getRelatorioEquipamentos);
router.get('/manutencoes', authenticateToken, getRelatorioManutencoes);

module.exports = router;