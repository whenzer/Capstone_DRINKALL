import Order from '../models/order.model.js';
import User from '../models/user.model.js';
import Product from '../models/product.model.js';
import stripe from 'stripe';
import {AfterShip} from 'aftership';
import dotenv from 'dotenv';
dotenv.config();
const stripeClient = new stripe(process.env.STRIPE_API_KEY);
const afterShip = new AfterShip(process.env.AFTERSHIP_API_KEY);

export const checkout = async (req, res) => {
    const shippingFee = {
        Luzon: 100,
        Visayas: 200,
        Mindanao: 250
    };
    try {
        console.log("Checkout request body:", req.body);
        const user = await User.findById(req.user._id, 'cart').populate('cart.item', 'name price measurement image');
        // calculate shipping fee
        const userRegion = req.body.region;
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        const selectedCartItems = user.cart.filter(cartItem => 
            req.body.selectedItems.some(selected => selected.cartId === cartItem._id.toString())
        );
        if (selectedCartItems.length === 0) {
            return res.status(400).json({ success: false, message: "No valid cart items selected" });
        }
        let orderPayload = {
            user: req.user._id,
            items: selectedCartItems.map(cartItem => ({
                productId: cartItem.item._id,
                quantity: cartItem.quantity,
                price: cartItem.item.price,
            })),
            shippingFee: shippingFee[userRegion] || 0,
            totalAmount: 0,
            shippingAddress: req.body.shippingAddress,
            deliveryDate: req.body.deliveryDate || null,
            shippingTrackingNumber: req.body.shippingTrackingNumber || null,
            paymentMethod: req.body.paymentMethod || 'Card'
        };
        const order = new Order(orderPayload);
        
        await order.save();
        // stock update
        for (const cartItem of selectedCartItems) {
            const product = await Product.findById(cartItem.item._id);
            if (product) {
                product.stock = (product.stock || 0) - cartItem.quantity;
                await product.save();
            }
        }
        
        // Clear purchased items from cart
        user.cart = user.cart.filter(cartItem => 
            !req.body.selectedItems.some(selected => selected.cartId === cartItem._id.toString())
        );
        await user.save();
        if(order.paymentMethod === 'Cash on Delivery'){
            return res.status(200).json({ success: true, message: "Order placed successfully", orderId: order._id });
        }
        // Payment processing with Stripe
        const paymentIntent = await stripeClient.paymentIntents.create({
            amount: Math.round(order.totalAmount * 100), // amount in cents
            currency: 'php',
            payment_method_types: ['card'],
            metadata: { orderId: order._id.toString() }
        });

        // save payment intent id to order
        order.paymentIntentId = paymentIntent.id;
        await order.save();

        // Send client secret to frontend
        res.status(200).json({ success: true, clientSecret: paymentIntent.client_secret, orderId: order._id });

    } catch (error) {
        console.error("Error fetching user cart:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const getUserOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).populate('items.productId', 'name price measurement image').sort({ createdAt: -1 }).lean();
        //if an order has shippingTrackingNumber and slug, fetch tracking info from AfterShip
        for(const order of orders){
            if( order.status === 'Shipped' &&(order.shippingTrackingNumber && order.slug)){
                console.log('trackingNumber and slug found for order');
                try{
                    const trackingInfo = await afterShip.tracking.getTracking({ slug: order.slug, tracking_number: order.shippingTrackingNumber });
                    order.trackingInfo = trackingInfo;
                }
                catch(error){
                    console.error("Error fetching tracking info for order", order._id, error);
                    order.trackingInfo = null;
                }
            }
        }
        res.status(200).json({ success: true, orders });
    }
    catch (error) {
        console.error("Error fetching user orders:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

// export const trackShipment = async (req, res) => {
//     const { slug, trackingNumber } = req.params;
//     try {
//         const trackingInfo = await afterShip.getTracking(slug, trackingNumber);
//         res.status(200).json({ success: true, trackingInfo });
//     } catch (error) {
//         console.error("Error fetching tracking info:", error);
//         res.status(500).json({ success: false, message: "Internal server error" });
//     }
// }