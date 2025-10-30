const express = require('express');
const router = express.Router();
const {
  getEstadosByEquipamento,
  createEstado
} = require('../controllers/estadoController');
const { authenticateToken } = require('../middleware/auth');

router.get('/equipamento/:numero_serie', authenticateToken, getEstadosByEquipamento);
router.post('/', authenticateToken, createEstado);

module.exports = router;