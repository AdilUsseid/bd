const express = require('express');
const router = express.Router();
const {
  getFotosByEstado,
  createFoto
} = require('../controllers/fotoController');
const { authenticateToken } = require('../middleware/auth');

router.get('/estado/:id_estado', authenticateToken, getFotosByEstado);
router.post('/', authenticateToken, createFoto);

module.exports = router;