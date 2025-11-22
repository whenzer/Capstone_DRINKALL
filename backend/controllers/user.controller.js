import User from '../models/user.model.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import Token from '../models/user.token.model.js';
import VerificationSession from '../models/verificationSession.model.js';
import nodemailer from 'nodemailer';
import cloudinary from '../config/cloudinary.js';
import { generateVerificationEmailTemplate, generateSuccessPage, generateErrorPage, generateResetPasswordEmailTemplate } from '../config/gen.js';
import RevokedToken from '../models/revokedtoken.model.js';
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// User Registration
export const uploadIDCard = async (req, res) => {
    try {
        const userId = req.user._id;
        const idCard = req.body.idCard;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        // Upload to Cloudinary
        const uploadResult = await cloudinary.uploader.upload(idCard, {
            folder: 'drinkall/idcards',
            use_filename: true,
            unique_filename: false,
            resource_type: 'image'
        });

        user.idcard = uploadResult.secure_url;
        user.idVerified = false; // Reset verification status on new upload
        user.idRejected = false;
        await user.save();
        res.status(200).json({ success: true, message: "ID Card uploaded successfully", data: user.idcard });
    } catch (error) {
        console.error("Error in Uploading ID Card: ", error.message);
        res.status(500).json({ success: false, message: error.message });
    }
}

export const userRegister = async (req, res) => {
    // Only accept and sanitize the registration fields we want to store at signup.
    // We intentionally ignore any `address` field here — shipping addresses are saved separately via the shipping-address endpoints.
    const user = { ...req.body };
    if (user.address !== undefined) delete user.address;
    
    try {
        const existingUser = await User.find({ email: user.email });
        
        if (existingUser.length > 0) {
            return res.status(400).json({ success: false, message: "User already exists" });
        }

        // Require ID during registration
        const idCard = user.idCard || user.idcard || req.body.idCard;
        if (!idCard) {
            return res.status(400).json({ success: false, message: "ID card is required for registration" });
        }

        // Hash password
        // Upload ID Card to Cloudinary and record the secure URL
        try {
            const uploadResult = await cloudinary.uploader.upload(idCard, {
                folder: 'drinkall/idcards',
                use_filename: true,
                unique_filename: false,
                resource_type: 'image'
            });
            user.idcard = uploadResult.secure_url;
            user.idVerified = false;
        } catch (err) {
            console.error('Error uploading ID during registration:', err?.message || err);
            return res.status(500).json({ success: false, message: 'Failed to upload ID. Please try again.' });
        }

        const hashedPassword = await bcrypt.hash(user.password, 10);
        user.password = hashedPassword;

        const newUser = new User(user);
        await newUser.save();

        // If client supplied a registration flow id, create a verification session so the client can poll for tokens
        // Accept either registrationFlowId or flowId from payload for backwards compatibility
        const flowId = user.registrationFlowId || user.flowId || null;
        if (flowId) {
            try {
                const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // expire in 24h
                await VerificationSession.create({ flowId, userId: newUser._id, expiresAt });
            } catch (err) {
                console.warn('Could not persist verification session:', err?.message || err);
            }
        }

        const tokenPayload = { id: newUser._id };
        if (flowId) tokenPayload.flowId = flowId;

        const token = jwt.sign(
            tokenPayload,
            process.env.VERIFY_TOKEN_SECRET,
            { expiresIn: '1d' }
        );
        const url = `${process.env.API_BASE_URL}/api/user/verify/${token}`;

        // Send verification email with luxury HTML template
        await transporter.sendMail({
            from: "DRINKALL - Verify Your Account <no-reply@drinkall.vercel.app>",
            to: newUser.email,
            subject: '✨ Verify Your DRINKALL Account',
            html: generateVerificationEmailTemplate(newUser.firstname, url, newUser.email, false)
        });

        res.status(201).json({ success: true });
    } catch (error) {
        console.error("Error in Create User: ", error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const verifyUser = async (req, res) => {
    const { token } = req.params;
    if (!token) {
        return res.status(400).send(generateErrorPage("Invalid Request", "Verification token is missing."));
    }
    try {
        const decoded = jwt.verify(token, process.env.VERIFY_TOKEN_SECRET);
        const userId = decoded.id;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).send(generateErrorPage("Invalid Credentials", "The verification link is invalid or has expired."));
        }
        // Create a sanitized payload for tokens (do not include password, cart, orders)
        const userPayload = user.toObject();
        delete userPayload.password;
        delete userPayload.cart;
        delete userPayload.orders;
        delete userPayload.__v;

        // Sign refresh and access tokens like during login
        const refreshToken = jwt.sign(
            userPayload,
            process.env.REFRESH_TOKEN_SECRET,
            { expiresIn: '7d' }
        );
        const accessToken = jwt.sign(
            userPayload,
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: '15m' }
        );

        // Persist refresh token in Token store (create or update)
        try {
            await Token.create({ refreshToken, userId: user._id });
        } catch (err) {
            console.warn('Could not persist refresh token:', err?.message || err);
        }

        // If this verification token referenced a registration flow, store tokens in that session so the originator
        // who initiated registration (e.g., desktop) can poll and receive tokens to auto-login.
        if (decoded && decoded.flowId) {
            try {
                const session = await VerificationSession.findOne({ flowId: decoded.flowId, userId: user._id });
                if (session) {
                    session.accessToken = accessToken;
                    session.refreshToken = refreshToken;
                    // set a short TTL - tokens valid for up to 7 days for refresh, but session only needs short window
                    session.expiresAt = new Date(Date.now() + 60 * 60 * 1000); // expire in 1h
                    await session.save();
                }
            } catch (err) {
                console.warn('Failed to persist tokens for verification session:', err?.message || err);
            }
        }

        // Build inline script that stores tokens in localStorage then redirects the user to frontend
        // Capture a sanitized user object for the browser (avoid heavy arrays)
        const safeUserForClient = { ...userPayload };
        delete safeUserForClient.loginAttempts;
        delete safeUserForClient.lockUntil;

        const script = `<script>
            try {
                localStorage.setItem('accessToken', ${JSON.stringify(accessToken)});
                localStorage.setItem('refreshToken', ${JSON.stringify(refreshToken)});
                localStorage.setItem('userData', ${JSON.stringify(JSON.parse(JSON.stringify(safeUserForClient)))});
                // also mark a short-lived flag so frontend can show a welcome message if desired
                localStorage.setItem('justVerifiedAt', String(Date.now()));
                window.location.href = ${JSON.stringify(process.env.FRONTEND_URL || 'https://drinkall.vercel.app')};
            } catch (e) { console.error(e); }
        </script>`;

        if (user.verified) {
            // If already verified, send a page that will still auto-login and redirect
            return res.status(200).send(generateSuccessPage("Already Verified", "Your email has already been verified. Redirecting you to your account…", script));
        }

        // Mark user as verified and save
        user.verified = true;
        await user.save();

        // Send a success page that will set the tokens and forward the user to the frontend (auto-login)
        res.status(200).send(generateSuccessPage("Email Verified Successfully!", "Your account has been activated. Redirecting you to your account…", script));
    }
    catch (error) {
        console.error("Error in Verify User: ", error.message);
        if (error.name === 'TokenExpiredError') {
            return res.status(400).send(generateErrorPage("Link Expired", "Your verification link has expired. Please request a new verification email."));
        }
        res.status(500).send(generateErrorPage("Verification Failed", "An error occurred while verifying your email. Please try again later."));
    }
}

export const resendVerificationEmail = async (req, res) => {
    const { email, flowId } = req.body;
    if (!email) {
        return res.status(400).json({ success: false, message: "Email is required" });
    }
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: "Invalid Credentials" });
        }
        if (user.verified) {
            return res.status(400).json({ success: false, message: "User already verified" });
        }
        const tokenPayload = { id: user._id };
        if (flowId) tokenPayload.flowId = flowId;

        const token = jwt.sign(
            tokenPayload,
            process.env.VERIFY_TOKEN_SECRET,
            { expiresIn: '1d' }
        );
        const url = `${process.env.API_BASE_URL}/api/user/verify/${token}`;
        
        // Send verification email with luxury HTML template
        await transporter.sendMail({
            from: `"DRINKALL" <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: '✨ Verify Your DRINKALL Account',
            html: generateVerificationEmailTemplate(user.firstname, url, user.email, true)
        });
        
        // If a flowId was supplied (resend from origin device), ensure a verification session exists
        if (flowId) {
            try {
                const exists = await VerificationSession.findOne({ flowId, userId: user._id });
                if (!exists) {
                    await VerificationSession.create({ flowId, userId: user._id, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) });
                }
            } catch (err) {
                console.warn('Could not ensure verification session on resend:', err?.message || err);
            }
        }

        res.status(200).json({ success: true, message: "Verification email resent" });
    } catch (error) {
        console.error("Error in Resend Verification Email: ", error.message);
        res.status(500).json({ success: false, message: error.message });
    }
}

// User Login
export const userLogin = async (req, res) => {
    
    try {
        const userPayload = req.body.user;
        delete userPayload.password; // Remove password from payload
        delete userPayload.__v; // Remove __v from payload 
        delete userPayload.cart; // Remove cart from payload
        delete userPayload.orders; // Remove orders from payload
        
        const refreshToken = jwt.sign(
            userPayload,
            process.env.REFRESH_TOKEN_SECRET,
            { expiresIn: '7d' }
        );

        Token.create({ refreshToken, userId: userPayload._id });
        // Generate JWT token
        const accessToken = jwt.sign(
            userPayload,
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: '15m' }
        );
        

        // Send tokens to client 

        res.status(200).json({ success: true, accessToken, refreshToken });
    } catch (error) {
        console.error("Error in User Login: ", error.message);
        res.status(500).json({ success: false, message: error.message });
    }
}

export const userToken = async (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        return res.status(401).json({ success: false, message: "Token is required" });
    }
    try {
        const existingToken = await Token.findOne({ refreshToken });
        if (!existingToken) {
            return res.status(403).json({ success: false, message: "Invalid token" });
        }
        jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, (err, user) => {
            if (err) return res.status(403).json({ success: false, message: "Invalid token" });
            const { iat, exp, ...userPayload } = user; 
            const accessToken = jwt.sign(
                userPayload,
                process.env.ACCESS_TOKEN_SECRET,
                { expiresIn: '15m' }
            );
            res.status(200).json({ success: true, accessToken });
        });
    }
    catch (error) {
        console.error("Error in Token Generation: ", error.message);
        res.status(500).json({ success: false, message: error.message });
    }
}

export const userLogout = (req, res) => {

    const { token } = req.body;
    if (!token) {
        return res.status(400).json({ success: false, message: "Token is required" });
    }
    //find one and delete no longer accepts a callback
    Token.findOneAndDelete({ refreshToken: token })
        .then(deletedToken => {
            if (!deletedToken) {
                return res.status(404).json({ success: false, message: "Token not found" });
            }
            res.status(200).json({ success: true, message: "Logged out successfully" });
        })
        .catch(error => {
            console.error("Error in User Logout: ", error.message);
            res.status(500).json({ success: false, message: error.message });
        });
}

export const resetPasswordRequest = async (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ success: false, message: "Email is required" });
    }
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        const token = jwt.sign(
            { id: user._id },
            process.env.PASSWORD_RESET_TOKEN_SECRET,
            { expiresIn: '1h' }
        );
        const url = `${process.env.FRONTEND_BASE_URL}/reset-password/${token}`;
        // Send reset password email
        await transporter.sendMail({
            from: "DRINKALL - Password Reset <no-reply@drinkall.com>",
            to: email,
            subject: "Password Reset Request",
            html: generateResetPasswordEmailTemplate(url, user.email)
        });
        res.status(200).json({ success: true, message: "Password reset email sent" });
    } catch (error) {
        console.error("Error in Password Reset Request: ", error.message);
        res.status(500).json({ success: false, message: error.message });
    }
}

export const resetPassword = async (req, res) => {
    const { token } = req.params;
    const { newPassword } = req.body;
    const revoked = await RevokedToken.findOne({ token });
    if (revoked) {
        return res.status(400).json({ success: false, message: "This password reset link has already been used." });
    }
    if (!token) {
        return res.status(400).json({ success: false, message: "Token is required" });
    }
    if (!newPassword) {
        return res.status(400).json({ success: false, message: "New password is required" });
    }
    try {
        const decoded = jwt.verify(token, process.env.PASSWORD_RESET_TOKEN_SECRET);
        const userId = decoded.id;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();
        await RevokedToken.create({ token, expiresAt: new Date(decoded.exp * 1000) });
        res.status(200).json({ success: true, message: "Password reset successfully" });
    } catch (error) {
        console.error("Error in Reset Password: ", error.message);
        res.status(500).json({ success: false, message: error.message });
    }
}

// Shipping addresses management for authenticated users
export const getShippingAddresses = async (req, res) => {
    try {
        const user = await User.findById(req.user._id, 'shippingAddresses');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        res.status(200).json({ success: true, shippingAddresses: user.shippingAddresses || [] });
    } catch (err) {
        console.error('Error fetching shipping addresses:', err);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

export const addShippingAddress = async (req, res) => {
    try {
        const body = req.body;
        const required = ['street','city','province','zipcode'];
        for (const r of required) if (!body[r]) return res.status(400).json({ success: false, message: `${r} is required` });

        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const addr = {
            label: (body.label && String(body.label).trim()) || `${body.city} ${body.province}`,
            street: body.street,
            city: body.city,
            province: body.province,
            region: body.region || 'Luzon',
            zipcode: body.zipcode,
            country: body.country || 'Philippines',
            latitude: body.latitude,
            longitude: body.longitude
        };

        user.shippingAddresses = user.shippingAddresses || [];
        user.shippingAddresses.push(addr);
        await user.save();

        res.status(201).json({ success: true, shippingAddress: user.shippingAddresses[user.shippingAddresses.length - 1] });
    } catch (err) {
        console.error('Error adding shipping address:', err);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

export const updateShippingAddress = async (req, res) => {
    try {
        const { addressId } = req.params;
        const body = req.body;
        if (!addressId) return res.status(400).json({ success: false, message: 'addressId is required' });

        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const addr = user.shippingAddresses.id(addressId);
        if (!addr) return res.status(404).json({ success: false, message: 'Address not found' });

        // update fields
        ['label','street','city','province','region','zipcode','country','latitude','longitude'].forEach(k => {
            if (body[k] !== undefined) addr[k] = body[k];
        });
        await user.save();
        res.status(200).json({ success: true, shippingAddress: addr });
    } catch (err) {
        console.error('Error updating shipping address:', err);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

export const deleteShippingAddress = async (req, res) => {
    try {
        const { addressId } = req.params;
        if (!addressId) return res.status(400).json({ success: false, message: 'addressId is required' });

        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const addr = user.shippingAddresses.id(addressId);
        if (!addr) return res.status(404).json({ success: false, message: 'Address not found' });

        addr.remove();
        await user.save();

        res.status(200).json({ success: true, message: 'Address removed' });
    } catch (err) {
        console.error('Error deleting shipping address:', err);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

// Poll verification session for registration-origin device to retrieve issued tokens after verification
export const pollVerificationSession = async (req, res) => {
    const { flowId } = req.params;
    if (!flowId) return res.status(400).json({ success: false, message: 'flowId required' });
    try {
        const session = await VerificationSession.findOne({ flowId });
        if (!session) return res.status(404).json({ success: false, message: 'No session found' });
        // If tokens available, return them and consume the session
        if (session.accessToken && session.refreshToken) {
            // Fetch safe user data
            const user = await User.findById(session.userId).lean();
            const safe = user ? { ...user } : null;
            if (safe) {
                delete safe.password; delete safe.cart; delete safe.orders; delete safe.__v; delete safe.loginAttempts; delete safe.lockUntil;
            }
            // Remove session so tokens are single-use
            await VerificationSession.deleteOne({ _id: session._id });
            return res.status(200).json({ success: true, accessToken: session.accessToken, refreshToken: session.refreshToken, user: safe });
        }
        // No tokens yet, still pending
        return res.status(200).json({ success: true, pending: true });
    } catch (err) {
        console.error('pollVerificationSession err', err);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
}