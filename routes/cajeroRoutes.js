const express = require('express');
const router = express.Router();

const {
    iniciarSesionCajero
} = require('../controllers/authCajeroController');

router.post('/login', iniciarSesionCajero);

module.exports = router;
