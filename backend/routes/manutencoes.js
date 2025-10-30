const express = require('express');
const router = express.Router();
const {
  getAllManutencoes,
  getManutencaoById,
  createManutencao,
  updateManutencao,
  concluirManutencao,
  deleteManutencao
} = require('../controllers/manutencaoController');
const { authenticateToken } = require('../middleware/auth');

// ✅ ROTAS COMPLETAS PARA MANUTENÇÕES
router.get('/', authenticateToken, getAllManutencoes);
router.get('/:id', authenticateToken, getManutencaoById);
router.post('/', authenticateToken, createManutencao);
router.put('/:id', authenticateToken, updateManutencao);
router.put('/:id/concluir', authenticateToken, concluirManutencao);
router.delete('/:id', authenticateToken, deleteManutencao);

module.exports = router;