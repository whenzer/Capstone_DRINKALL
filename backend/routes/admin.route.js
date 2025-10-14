import express from 'express';
import { adminController } from '../controllers/admin.controller.js';
import { createProduct } from '../controllers/product.controller.js';
import authenticateAdmin from '../middleware/auth.admin.js';
import { shipOrder } from '../controllers/admin.controller.js';

const router = express.Router();
// All routes in this file are protected and require admin authentication
router.use(authenticateAdmin);

// Admin routes
router.get('/', adminController);
router.post('/createproduct', createProduct);

router.post('/order/:id/ship', shipOrder);

export default router;