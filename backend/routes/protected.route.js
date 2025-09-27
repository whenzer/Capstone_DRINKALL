import express from 'express';
import authenticateToken from '../middleware/auth.token.js';
import { protectedController, dashboardController} from '../controllers/protected.controller.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', protectedController);
router.get('/dashboard', dashboardController);

export default router;