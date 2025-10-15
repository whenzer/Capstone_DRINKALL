import express from 'express';
import { getAllProducts, getProductById, getProductsByCategory } from '../controllers/product.controller.js';

const router = express.Router();
router.get('/products', getAllProducts);
router.get('/products/:id', getProductById);
router.get('/category/:category', getProductsByCategory);

export default router;