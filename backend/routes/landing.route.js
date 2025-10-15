import express from 'express';
import { getLandingData } from '../controllers/landing.controller.js';
import { getAllProducts } from '../controllers/product.controller.js';

const router = express.Router();

router.get('/', getLandingData);
router.get('/products', getAllProducts);

export default router;