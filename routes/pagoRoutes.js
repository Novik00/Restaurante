const express = require('express');
const router = express.Router();

const Pago = require('../models/Pago');
const Cuenta = require('../models/Cuenta');
const Mesa = require('../models/Mesa');
const verificarCajero = require('../middleware/authCajero');

router.post('/', async (req, res) => {
    try {
        const { cuentaId, monto, metodo, referencia } = req.body;

        if (!cuentaId || !monto || !metodo) {
            return res.status(400).json({
                mensaje: 'Debes indicar la cuenta, el monto y el método de pago'
            });
        }

        if (!Number.isFinite(monto) || monto <= 0) {
            return res.status(400).json({
                mensaje: 'El monto debe ser mayor a cero'
            });
        }

        const metodosPermitidos = [
            'efectivo',
            'yape',
            'plin',
            'tarjeta'
        ];

        if (!metodosPermitidos.includes(metodo)) {
            return res.status(400).json({
                mensaje: 'Método de pago no válido'
            });
        }

        const cuenta = await Cuenta.findById(cuentaId);

        if (!cuenta || cuenta.estado !== 'abierta') {
            return res.status(404).json({
                mensaje: 'Cuenta no encontrada o cerrada'
            });
        }

        const pagosPendientes = await Pago.find({
            cuenta: cuentaId,
            estado: 'pendiente'
        });

        const totalPendiente = pagosPendientes.reduce(
            (total, pago) => total + pago.monto,
            0
        );

        const saldoDisponible = cuenta.saldoPendiente - totalPendiente;

        if (monto > saldoDisponible) {
            return res.status(400).json({
                mensaje: 'El monto supera el saldo disponible',
                saldoDisponible
            });
        }

        const nuevoPago = new Pago({
            cuenta: cuentaId,
            monto,
            metodo,
            referencia,
            estado: 'pendiente'
        });

        await nuevoPago.save();

        res.status(201).json({
            mensaje: 'Pago registrado correctamente, pendiente de verificación',
            pago: nuevoPago
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al registrar el pago',
            error: error.message
        });
    }
});

router.get('/', async (req, res) => {
    try {
        const pagos = await Pago.find()
            .populate('cuenta')
            .sort({ createdAt: -1 });

        res.json({
            mensaje: 'Pagos obtenidos correctamente',
            total: pagos.length,
            pagos
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener los pagos',
            error: error.message
        });
    }
});

router.get('/cuenta/:cuentaId', async (req, res) => {
    try {
        const pagos = await Pago.find({
            cuenta: req.params.cuentaId
        }).sort({ createdAt: -1 });

        res.json({
            mensaje: 'Pagos de la cuenta obtenidos correctamente',
            total: pagos.length,
            pagos
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener los pagos de la cuenta',
            error: error.message
        });
    }
});

router.put('/:id/estado', verificarCajero, async (req, res) => {
    try {
        const { estado } = req.body;

        if (!['confirmado', 'rechazado'].includes(estado)) {
            return res.status(400).json({
                mensaje: 'El estado debe ser confirmado o rechazado'
            });
        }

        const pago = await Pago.findById(req.params.id);

        if (!pago) {
            return res.status(404).json({
                mensaje: 'Pago no encontrado'
            });
        }

        if (pago.estado !== 'pendiente') {
            return res.status(400).json({
                mensaje: 'Este pago ya fue procesado'
            });
        }

        if (estado === 'rechazado') {
            pago.estado = 'rechazado';
            await pago.save();

            return res.json({
                mensaje: 'Pago rechazado correctamente',
                pago
            });
        }

        const cuenta = await Cuenta.findById(pago.cuenta);

        if (!cuenta || cuenta.estado !== 'abierta') {
            return res.status(404).json({
                mensaje: 'La cuenta no existe o está cerrada'
            });
        }

        if (pago.monto > cuenta.saldoPendiente) {
            return res.status(400).json({
                mensaje: 'El pago supera el saldo pendiente de la cuenta'
            });
        }

        pago.estado = 'confirmado';
        await pago.save();

        cuenta.totalPagado += pago.monto;
        cuenta.saldoPendiente -= pago.monto;

        if (cuenta.saldoPendiente <= 0.001) {
            cuenta.saldoPendiente = 0;
            cuenta.estado = 'cerrada';

            const mesa = await Mesa.findById(cuenta.mesa);

            if (mesa) {
                mesa.estado = 'disponible';
                await mesa.save();
            }
        }

        await cuenta.save();

        res.json({
            mensaje: 'Pago confirmado correctamente',
            pago,
            cuenta: {
                total: cuenta.total,
                totalPagado: cuenta.totalPagado,
                saldoPendiente: cuenta.saldoPendiente,
                estado: cuenta.estado
            }
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al procesar el pago',
            error: error.message
        });
    }
});

module.exports = router;
