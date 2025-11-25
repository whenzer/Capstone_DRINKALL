import express from 'express';
import { markAsReadyForPickup, handlePickupOrder, getUsersForVerification, verifyUserID, rejectUserID, adminController, getAllOrders, updateProduct, getOrderById, deleteProduct, markOrderAsProcessing, stripeSalesStatistics, reEvaluateOrders, removeBackground, setProductFeatured, getFeaturedProducts, getAllProductsAdmin, setFeaturedOrder, getSiteConfig, updateSiteConfig, uploadLandingBg, restockProduct, getProductRestockHistory, getRestockHistory } from '../controllers/admin.controller.js';
import { createProduct } from '../controllers/product.controller.js';
import authenticateAdmin from '../middleware/auth.admin.js';
import { shipOrder } from '../controllers/admin.controller.js';
import { deleteBlog } from '../controllers/blog.controller.js';
import { cancelOrder } from '../controllers/order.controller.js';
import { createRaffle, cancelRaffle, getRaffles, drawWinners, getRaffleById, editRaffle} from '../controllers/raffle.controller.js';

const router = express.Router();
// All routes in this file are protected and require admin authentication
router.use(authenticateAdmin);

// Admin routes
router.get('/', adminController);

router.post('/createproduct', createProduct);
router.post('/handle-pickup-order/:orderId', handlePickupOrder);
router.delete('/product/:id', deleteProduct);
router.post('/order/:id/ship', shipOrder);
router.post('/order/:id/ready-for-pickup', markAsReadyForPickup);
// product stock management
router.post('/product/:id/restock', restockProduct);
router.get('/product/:id/restock-history', getProductRestockHistory);
router.get('/restock-history', getRestockHistory);
// list users awaiting ID verification (uploaded idcard but not verified)
router.get('/users/id-verifications', getUsersForVerification);
router.get('/orders', getAllOrders);
router.get('/order/:id', getOrderById);
router.post('/order/:id/process', markOrderAsProcessing);
router.put('/product/update/:id', updateProduct);
router.get('/sales/statistics', stripeSalesStatistics);
router.post('/reevaluate-orders', reEvaluateOrders);
router.post('/remove-background', removeBackground);
router.put('/product/:id/featured', setProductFeatured);
router.get('/products/featured', getFeaturedProducts);
router.get('/products', getAllProductsAdmin);
router.post('/featured/order', setFeaturedOrder);
router.get('/site/config', getSiteConfig);
router.put('/site/config', updateSiteConfig);
router.post('/site/upload-bg', uploadLandingBg);
router.delete('/blog/:id', deleteBlog);
router.post('/order/:orderId/cancel', cancelOrder);
router.post('/raffle/create', createRaffle);
router.post('/raffle/:id/cancel', cancelRaffle);
router.get('/raffle/:id', getRaffleById);
router.get('/raffles', getRaffles);
router.post('/raffle/:id/draw-winners', drawWinners);
router.put('/raffle/:id/edit', editRaffle);
router.post('/verify-user-id/:userId', verifyUserID);
router.post('/reject-user-id/:userId', rejectUserID);

export default router;