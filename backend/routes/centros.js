const express = require('express');
const router = express.Router();
const {
  getAllCentros,
  createCentro
} = require('../controllers/centroController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, getAllCentros);
router.post('/', authenticateToken, createCentro);

module.exports = router;