// routes/usuarios.js
const express = require('express');
const router = express.Router();
const {
  getAllUsuarios,
  createUsuario,
  updateUsuario
} = require('../controllers/usuariosController');
const { authenticateToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/permissions');

router.get('/', authenticateToken, requireRole(['admin_central']), getAllUsuarios);
router.post('/', authenticateToken, requireRole(['admin_central']), createUsuario);
router.put('/:id', authenticateToken, requireRole(['admin_central']), updateUsuario);

module.exports = router;