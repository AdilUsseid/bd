const express = require('express');
const router = express.Router();
const {
  getCronogramasByEquipamento,
  createCronograma
} = require('../controllers/cronogramaController');
const { authenticateToken } = require('../middleware/auth');

router.get('/equipamento/:numero_serie', authenticateToken, getCronogramasByEquipamento);
router.post('/', authenticateToken, createCronograma);

module.exports = router;