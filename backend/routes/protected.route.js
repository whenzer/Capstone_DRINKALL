import express from 'express';
import authenticateToken from '../middleware/auth.token.js';
import { protectedController, dashboardController} from '../controllers/protected.controller.js';
import { addToCart, removeFromCart, viewCart, updateCartItem, deleteCart} from '../controllers/cart.controller.js';
import { checkout,checkoutPickup, getUserOrders, trackShipment, payExistingOrder, getOrderReceipt, cancelOrder } from '../controllers/order.controller.js';
import { rateProduct } from '../controllers/product.controller.js';
import { createBlog, deleteBlog, addComment, likeBlog, dislikeBlog, undislikeBlog, unlikeBlog, deleteComment, editBlog } from '../controllers/blog.controller.js';
import { uploadIDCard } from '../controllers/user.controller.js';
import { getShippingAddresses, addShippingAddress, updateShippingAddress, deleteShippingAddress } from '../controllers/user.controller.js';
import { joinRaffle } from '../controllers/raffle.controller.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', protectedController);
router.get('/dashboard', dashboardController);

router.post('/add-to-cart', addToCart);
router.delete('/remove-from-cart/:id', removeFromCart);
router.get('/view-cart', viewCart);
router.put('/update-cart-item/:id', updateCartItem);

router.post('/checkout', checkout);
router.post('/checkout-pickup', checkoutPickup);
router.get('/orders', getUserOrders);
router.get('/track-shipment/:orderId', trackShipment);
router.get('/order-receipt/:orderId', getOrderReceipt);
router.post('/pay-existing-order/:orderId', payExistingOrder);
router.post('/cancel-order/:orderId', cancelOrder);

router.post('/product/:productId/rate', rateProduct);
router.delete('/delete-cart/:cartId', deleteCart);
router.post('/blog', createBlog);
router.delete('/blog/:id', deleteBlog);
router.post('/blog/:id/comment', addComment);
router.post('/blog/:id/like', likeBlog);
router.post('/blog/:id/dislike', dislikeBlog);
router.post('/blog/:id/unlike', unlikeBlog);
router.post('/blog/:id/undislike', undislikeBlog);
router.delete('/blog/:blogId/comment/:commentId', deleteComment);
router.put('/blog/:id', editBlog);
router.post('/upload-id-card', uploadIDCard);

// Shipping address management for user
router.get('/user/shipping-addresses', getShippingAddresses);
router.post('/user/shipping-addresses', addShippingAddress);
router.put('/user/shipping-addresses/:addressId', updateShippingAddress);
router.delete('/user/shipping-addresses/:addressId', deleteShippingAddress);

router.post('/raffle/:id/join', joinRaffle);

export default router;