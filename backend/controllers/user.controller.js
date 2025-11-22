import User from '../models/user.model.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import Token from '../models/user.token.model.js';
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

        const token = jwt.sign(
            { id: newUser._id },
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
        if (user.verified) {
            return res.status(200).send(generateSuccessPage("Already Verified", "Your email has already been verified. You can now sign in to your account."));
        }
        user.verified = true;
        await user.save();
        res.status(200).send(generateSuccessPage("Email Verified Successfully!", "Your account has been activated. You can now sign in and start shopping."));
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
    const { email } = req.body;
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
        const token = jwt.sign(
            { id: user._id },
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