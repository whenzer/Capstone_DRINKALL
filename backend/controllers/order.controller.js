import Order from '../models/order.model.js';
import User from '../models/user.model.js';
import Product from '../models/product.model.js';
import stripe from 'stripe';
import {AfterShip} from 'aftership';
import dotenv from 'dotenv';
import Raffle from '../models/raffle.model.js';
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
    const user = await User.findById(req.user._id, 'cart age orders idcard').populate('cart.item', 'name price measurement image meta.category');
        // check stock availability
        if (!user.idcard) {
            return res.status(400).json({ success: false, message: "Please upload a valid ID in your profile to proceed with the order." });
        }

        for (const selected of req.body.selectedItems) {
            const cartItem = user.cart.find(ci => ci._id.toString() === selected.cartId);
            if (!cartItem) {
                return res.status(400).json({ success: false, message: `Cart item with ID ${selected.cartId} not found` });
            }
            const product = await Product.findById(cartItem.item._id);
            if (!product) {
                return res.status(404).json({ success: false, message: `Product for cart item ID ${selected.cartId} not found` });
            }
            if (product.stock < cartItem.quantity) {
                return res.status(400).json({ success: false, message: `Insufficient stock for product ${product.name}` });
            }
        }
        // age verification for alcohol products
        const userDetails = await User.findById(req.user._id, 'age');
        const hasAlcohol = user.cart.some(cartItem => {
            const cat = cartItem?.item?.meta?.category || cartItem?.item?.category;
            return ['beer', 'wine', 'spirits'].includes(String(cat).toLowerCase()) &&
                req.body.selectedItems.some(selected => selected.cartId === cartItem._id.toString());
        });
        if (hasAlcohol && userDetails.age < 18) {
            return res.status(403).json({ success: false, message: "You must be at least 18 years old to purchase alcoholic products." });
        }
        // calculate shipping fee
        const userRegion = req.body.region;
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        if (!shippingFee[userRegion]){
            return res.status(400).json({ success: false, message: "Invalid shipping region" });
        }
        if (!user.cart || user.cart.length === 0) {
            return res.status(400).json({ success: false, message: "Cart is empty" });
        }

        

        const selectedCartItems = user.cart.filter(cartItem => 
            req.body.selectedItems.some(selected => selected.cartId === cartItem._id.toString())
        );
        if (selectedCartItems.length === 0) {
            return res.status(400).json({ success: false, message: "No valid cart items selected" });
        }
        // calculate total amount and prepare order items
        let totalAmount = selectedCartItems.reduce((acc, cartItem) => {
            return acc + (cartItem.item.price * cartItem.quantity);
        }, 0);
        totalAmount += shippingFee[userRegion];
        // if total amount is more than 999999 and payment method is card
        console.log("Total Amount: ", totalAmount);
        if (totalAmount > 999999 && req.body.paymentMethod === 'Card') {
            return res.status(400).json({ success: false, message: "For orders above ₱999,999, please choose Cash on Delivery as your payment method." });
        }
        let orderPayload = {
            user: req.user._id,
            items: selectedCartItems.map(cartItem => ({
                productId: cartItem.item._id,
                quantity: cartItem.quantity,
                price: cartItem.item.price,
            })),
            shippingFee: shippingFee[userRegion],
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
        user.orders.push(order._id);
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

export const payExistingOrder = async (req, res) => {
    const { orderId } = req.params;
    try {
        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }
        if (order.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: "Unauthorized access to this order" });
        }
        if (order.paymentMethod === 'Cash on Delivery') {
            return res.status(400).json({ success: false, message: "This order is set for Cash on Delivery" });
        }
        const paymentIntent = await stripeClient.paymentIntents.retrieve(order.paymentIntentId);
        if (paymentIntent.status === 'succeeded') {
            return res.status(400).json({ success: false, message: "Order is already paid" });
        }
        if (!paymentIntent) {
            // create new payment intent
            const newPaymentIntent = await stripeClient.paymentIntents.create({
                amount: Math.round(order.totalAmount * 100), // amount in cents
                currency: 'php',
                payment_method_types: ['card'],
                metadata: { orderId: order._id.toString() }
            });
            order.paymentIntentId = newPaymentIntent.id;
            await order.save();
            return res.status(200).json({ success: true, clientSecret: newPaymentIntent.client_secret });
        }
        if (paymentIntent.status === 'canceled') {
            const newPaymentIntent = await stripeClient.paymentIntents.create({
                amount: Math.round(order.totalAmount * 100), // amount in cents
                currency: 'php',
                payment_method_types: ['card'],
                metadata: { orderId: order._id.toString() }
            });
            order.paymentIntentId = newPaymentIntent.id;
            await order.save();
            return res.status(200).json({ success: true, clientSecret: newPaymentIntent.client_secret });
        }
        res.status(200).json({ success: true, clientSecret: paymentIntent.client_secret });
    } catch (error) {
        console.error("Error processing payment for existing order:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const getUserOrders = async (req, res) => {
    try {
        // const orders = await Order.find({ user: req.user._id }, '-paymentIntentId')
        // .populate('items.productId', 'name price measurement image').sort({ createdAt: -1 });
        const user = await User.findById(req.user._id, 'orders')
            .populate({
                path: 'orders',
                populate: {
                    path: 'items.productId',
                    select: 'name price measurement image'
                }
            });
        res.status(200).json({ success: true, orders: user.orders });
    }
    catch (error) {
        console.error("Error fetching user orders:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const trackShipment = async (req, res) => {
    const { orderId } = req.params;
    try {
        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }
        if (order.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: "Unauthorized access to this order" });
        }
        if (!order.shippingTrackingNumber || !order.slug) {
            return res.status(400).json({ success: false, message: "No tracking information available for this order" });
        }
        const trackingInfo = await afterShip.tracking.getTracking({
            slug: order.slug,
            tracking_number: order.shippingTrackingNumber
        });
        res.status(200).json({ success: true, trackingInfo });
    } catch (error) {
        console.error("Error tracking shipment:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const getOrderReceipt = async (req, res) => {
    const { orderId } = req.params;
    try {
        const order = await Order.findById(orderId);
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
        if (order.user.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Unauthorized' });
        if (order.paymentMethod !== 'Card') return res.status(400).json({ success: false, message: 'No card receipt for this order' });
        if (!order.paymentIntentId) return res.status(404).json({ success: false, message: 'Payment intent not found' });
        try {
            const pi = await stripeClient.paymentIntents.retrieve(order.paymentIntentId);
            let charge = null;
            // Prefer latest_charge id if present (some PI shapes include latest_charge but empty charges.data)
            if (pi?.latest_charge) {
                try {
                    charge = await stripeClient.charges.retrieve(pi.latest_charge);
                } catch (err) {
                    console.warn('Failed to retrieve charge via latest_charge id, falling back to charges.data', err);
                }
            }
            // fallback to charges.data[0]
            if (!charge && pi?.charges?.data && pi.charges.data.length) {
                charge = pi.charges.data[0];
            }
            const receiptUrl = charge?.receipt_url || null;
            if (!receiptUrl) return res.status(404).json({ success: false, message: 'Receipt not available' });
            return res.status(200).json({ success: true, receiptUrl });
        } catch (err) {
            console.error('Error fetching payment intent/charge:', err);
            return res.status(500).json({ success: false, message: 'Failed to retrieve receipt' });
        }
    } catch (error) {
        console.error('Error in getOrderReceipt:', error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

export const cancelOrder = async (req, res) => {
    const { orderId } = req.params;
    try {
        const order = await Order.findById(orderId);
        //participants.order
        const raffle = await Raffle.findOne({ 'participants.order': orderId });
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }
        if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: "Unauthorized access to this order" });
        }
        if (order.status === 'Paid') {
        try {
            const paymentIntent = await stripeClient.paymentIntents.retrieve(order.paymentIntentId);

            if (paymentIntent?.status === 'succeeded') {
            // Check if refund already exists
            const existingRefunds = await stripeClient.refunds.list({
                payment_intent: order.paymentIntentId,
                limit: 1,
            });

            if (existingRefunds.data.length > 0) {
                return res.status(400).json({
                success: false,
                message: "Order already refunded",
                });
            }

            // Create refund
            const refund = await stripeClient.refunds.create({
                payment_intent: order.paymentIntentId,
                reason: 'requested_by_customer', // 'order_cancellation' isn’t a valid Stripe reason
            });

            // Update order after successful refund
            order.status = 'Cancelled';
            order.refundId = refund.id;
            await order.save();
            if (raffle) {
                // Remove participant from raffle
                raffle.participants = raffle.participants.filter(p => p.order.toString() !== orderId);
                await raffle.save();
            }
            return res.status(200).json({
                success: true,
                message: "Order cancelled and refunded successfully",
                refund,
            });
            } else {
            return res.status(400).json({
                success: false,
                message: "Payment not eligible for refund",
            });
            }
        } catch (error) {
            console.error("Refund error:", error);
            return res.status(500).json({
            success: false,
            message: "An error occurred while processing the refund",
            error: error.message,
            });
        }
        }
        else if (order.status === 'Pending') {
            if (raffle) {
                // Remove participant from raffle
                raffle.participants = raffle.participants.filter(p => p.order.toString() !== orderId);
                await raffle.save();
            }
            order.status = 'Cancelled';
            await order.save();
            return res.status(200).json({ success: true, message: "Order cancelled successfully" });
        } else {
            return res.status(400).json({ success: false, message: "Order cannot be cancelled at this stage" });
        }
    } catch (error) {
        console.error("Error cancelling order:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
}