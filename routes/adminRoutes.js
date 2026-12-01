const express = require('express');
const router = express.Router();

const {iniciarSesionAdmin} = require('../controllers/authAdminController');
const verificarAdmin = require('../middleware/authAdmin');
const {cambiarEstadoMesero,actualizarMesasMesero} = require('../controllers/adminMeseroController');
const {registrarCajero,obtenerCajeros} = require('../controllers/adminCajeroController');
const {registrarCocinero,obtenerCocineros} = require('../controllers/adminCocineroController');

router.post('/login', iniciarSesionAdmin);

router.put('/meseros/:id/estado', verificarAdmin, cambiarEstadoMesero);
router.put('/meseros/:id/mesas', verificarAdmin, actualizarMesasMesero);
router.post('/cajeros', verificarAdmin, registrarCajero);
router.get('/cajeros', verificarAdmin, obtenerCajeros);
router.post('/cocineros', verificarAdmin, registrarCocinero);
router.get('/cocineros', verificarAdmin, obtenerCocineros);

module.exports = router;
