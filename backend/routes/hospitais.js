const express = require('express');
const router = express.Router();
const {
  getAllHospitais,
  createHospital
} = require('../controllers/hospitalController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, getAllHospitais);
router.post('/', authenticateToken, createHospital);

module.exports = router;