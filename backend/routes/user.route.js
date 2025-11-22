import express from 'express';
import { userRegister, userLogin, userLogout, userToken, verifyUser, resendVerificationEmail, resetPasswordRequest, resetPassword, pollVerificationSession } from '../controllers/user.controller.js';
import authenticateLogin from '../middleware/auth.login.js';

const router = express.Router();

router.post('/register', userRegister);
router.post('/login',authenticateLogin, userLogin);
router.delete('/logout', userLogout);
router.post('/token', userToken);
router.get('/verify/:token', verifyUser);
router.get('/verification/session/:flowId', pollVerificationSession);
router.post('/resend-verification', resendVerificationEmail);
router.post('/reset-password-request', resetPasswordRequest);
router.post('/reset-password/:token', resetPassword);


export default router;