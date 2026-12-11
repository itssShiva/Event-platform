import jwt from 'jsonwebtoken';

export function getAuthCookieOptions() {
    const isProduction =
        process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';

    return {
        httpOnly: true,
        sameSite: 'strict',
        secure: isProduction,
        path: '/',
    };
}

const generateTokenAndSetCookie = (organizationId, res) => {
    const token = jwt.sign({ id: organizationId }, process.env.JWT_SECRET, {
        expiresIn: '7d',
    });

    res.cookie('token', token, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        ...getAuthCookieOptions(),
    });

    return token;
};

export default generateTokenAndSetCookie;
