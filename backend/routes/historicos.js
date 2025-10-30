const express = require('express');
const router = express.Router();
const {
  getHistoricoByEquipamento
} = require('../controllers/historicoController');
const { authenticateToken } = require('../middleware/auth');

router.get('/equipamento/:numero_serie', authenticateToken, getHistoricoByEquipamento);

module.exports = router;