const express = require('express');
const { obtenerTipoCambio } = require('../controllers/externoController');

const router = express.Router();

router.get('/tipo-cambio', obtenerTipoCambio);

module.exports = router;