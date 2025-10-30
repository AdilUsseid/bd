const express = require('express');
const router = express.Router();
const {
  getGarantiasByEquipamento,
  createGarantia
} = require('../controllers/garantiaController');
const { authenticateToken } = require('../middleware/auth');

router.get('/equipamento/:numero_serie', authenticateToken, getGarantiasByEquipamento);
router.post('/', authenticateToken, createGarantia);

module.exports = router;