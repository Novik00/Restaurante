const jwt = require('jsonwebtoken');
const verificarCajero = (req, res, next) => {
    try {
        const authorization = req.headers.authorization;

        if (!authorization || !authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                mensaje: 'Debes iniciar sesión como cajero'
            });
        }

        const token = authorization.split(' ')[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.rol !== 'cajero') {
            return res.status(403).json({
                mensaje: 'No tienes permisos de Caja'
            });
        }

        req.cajero = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            mensaje: 'Token inválido o vencido'
        });
    }
};

module.exports = verificarCajero;
