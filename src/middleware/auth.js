import jwt from 'jsonwebtoken';

export const verifyToken = async (req, reply) => {
    try {
        const authHaeader = req.headers['authorization'];
        if (!authHaeader || !authHaeader.startsWith('Bearer ')) {
            return reply.status(401).send({ message: "Authorization header missing or malformed" });
        }
        const token = authHaeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        req.user = decoded;
        return true;
    } catch (error) {
        return reply.status(401).send({ message: "Invalid or expired token" });
    }
}