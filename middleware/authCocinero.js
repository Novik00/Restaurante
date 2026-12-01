const jwt = require('jsonwebtoken');
const verificarCocinero = (req, res, next) => {
    try {
        const authorization = req.headers.authorization;

        if (!authorization || !authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                mensaje: 'Debes iniciar sesión como cocinero'
            });
        }

        const token = authorization.split(' ')[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.rol !== 'cocinero') {
            return res.status(403).json({
                mensaje: 'No tienes permisos de Cocina'
            });
        }

        req.cocinero = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            mensaje: 'Token inválido o vencido'
        });
    }
};

module.exports = verificarCocinero;
