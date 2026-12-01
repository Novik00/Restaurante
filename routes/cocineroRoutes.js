const express = require('express');
const router = express.Router();

const {
    iniciarSesionCocinero
} = require('../controllers/authCocineroController');

router.post('/login', iniciarSesionCocinero);

module.exports = router;
