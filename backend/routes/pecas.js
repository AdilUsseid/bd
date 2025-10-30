const express = require('express');
const router = express.Router();
const {
  getPecasByManutencao,
  createPeca
} = require('../controllers/pecaController');
const { authenticateToken } = require('../middleware/auth');

router.get('/manutencao/:id_manutencao', authenticateToken, getPecasByManutencao);
router.post('/', authenticateToken, createPeca);

module.exports = router;