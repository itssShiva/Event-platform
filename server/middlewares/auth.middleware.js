import jwt from 'jsonwebtoken';

export const verifyToken = (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({
                message: 'Access denied. Please log in.',
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.orgId = decoded.id;

        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                message: 'Session expired. Please log in again.',
            });
        }

        return res.status(401).json({
            message: 'Invalid session. Please log in again.',
        });
    }
};