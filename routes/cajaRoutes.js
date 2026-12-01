const express = require('express');
const router = express.Router();

const verificarCajero = require('../middleware/authCajero');

const {
    obtenerCuentasAbiertas,
    obtenerHistorialPagos
} = require('../controllers/cajaController');

router.get('/cuentas-abiertas', verificarCajero, obtenerCuentasAbiertas);
router.get('/historial-pagos', verificarCajero, obtenerHistorialPagos);

module.exports = router;
