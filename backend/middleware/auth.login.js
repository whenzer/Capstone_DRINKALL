import User from '../models/user.model.js';
import bcrypt from 'bcrypt';

const authenticateLogin = async (req, res, next) => {
    const user = req.body;

    if (!user.email || !user.password) {
        return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    try{
        const existingUser = await User.findOne({ email: user.email });

        if (!existingUser) {
            return res.status(404).json({ success: false, message: "Invalid Credentials" });
        }

        // Check if account is locked
        if (existingUser.isLocked) {
            const lockTimeRemaining = Math.ceil((existingUser.lockUntil - Date.now()) / 60000); // minutes
            return res.status(423).json({ 
                success: false, 
                message: `Account is temporarily locked due to multiple failed login attempts. Please try again in ${lockTimeRemaining} minute${lockTimeRemaining !== 1 ? 's' : ''}.`,
                lockUntil: existingUser.lockUntil
            });
        }



        const passwordMatch = await bcrypt.compare(user.password, existingUser.password);
        
        if (!passwordMatch) {
            // Increment login attempts
            await existingUser.incLoginAttempts();
            
            const attempts = existingUser.loginAttempts + 1;
            const remainingAttempts = Math.max(0, 5 - attempts);
            
            if (attempts >= 5) {
                const lockDurationMinutes = 5 * Math.pow(2, (attempts - 5) * 2);
                return res.status(401).json({ 
                    success: false, 
                    message: `Invalid credentials. Account locked for ${lockDurationMinutes} minutes due to multiple failed attempts.`,
                    attemptsRemaining: 0,
                    locked: true
                });
            }
            
            
            return res.status(401).json({ 
                success: false, 
                message: `Invalid credentials. ${remainingAttempts} attempt${remainingAttempts !== 1 ? 's' : ''} remaining before account lock.`,
                attemptsRemaining: remainingAttempts
            });
        }
        if (!existingUser.verified) {
            return res.status(403).json({ success: false, message: "User not verified" });
        }

        // Reset login attempts on successful login
        if (existingUser.loginAttempts > 0 || existingUser.lockUntil) {
            await existingUser.resetLoginAttempts();
        }

        req.body.user = existingUser.toObject();

    }catch (error) {
        console.error("Error in User Login: ", error.message);
        return res.status(500).json({ success: false, message: error.message });
    }

    next();
}

export default authenticateLogin;