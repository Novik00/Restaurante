const jwt = require('jsonwebtoken');
const verificarMesero = (req, res, next) => {
    try {
        const authorization = req.headers.authorization;

        if (!authorization || !authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                mensaje: 'Debes iniciar sesión para continuar'
            });
        }

        const token = authorization.split(' ')[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.rol !== 'mesero') {
            return res.status(403).json({
                mensaje: 'No tienes permisos para acceder'
            });
        }

        if (req.params.id && req.params.id !== decoded.id) {
            return res.status(403).json({
                mensaje: 'No puedes acceder a los pedidos de otro mesero'
            });
        }

        req.mesero = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            mensaje: 'Token inválido o vencido'
        });
    }
};

module.exports = verificarMesero;
