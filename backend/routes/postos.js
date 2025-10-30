const express = require('express');
const router = express.Router();
const {
  getAllPostos,
  createPosto
} = require('../controllers/postoController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, getAllPostos);
router.post('/', authenticateToken, createPosto);

module.exports = router;