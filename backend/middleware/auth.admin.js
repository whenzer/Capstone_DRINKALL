import User from '../models/user.model.js';
import jwt from 'jsonwebtoken';

const authenticateAdmin = async (req, res, next) => {
    const token = req.headers['authorization'] && req.headers['authorization'].split(' ')[1];
    if (!token) return res.sendStatus(401);
    try {
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        const user = await User.findById(decoded._id).lean();
        delete user.password; // Remove password from user object
        delete user.__v; // Remove __v from user object
        if (!user || user.role !== 'admin') {
            return res.status(403).json({ success: false, message: "Access denied" });
        }
        req.user = user;
        next();
    } catch (error) {
        return res.sendStatus(401);
    }
};


export default authenticateAdmin;