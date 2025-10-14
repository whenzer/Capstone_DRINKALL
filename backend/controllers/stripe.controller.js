import Stripe from 'stripe';
import Order from '../models/order.model.js';

const stripe = new Stripe(process.env.STRIPE_API_KEY);

export const handleStripeWebhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
        console.error('Webhook signature verification failed.', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }
    // Handle the event
    switch (event.type) {
        case 'payment_intent.succeeded':
            const paymentIntent = event.data.object;
            // Update order status to 'Paid'
            const orderId = paymentIntent.metadata.orderId;
            await Order.findByIdAndUpdate(orderId, { status: 'Paid' });
            console.log(`PaymentIntent for order ${orderId} was successful!`);
            break;
        case 'payment_intent.payment_failed':
            const failedIntent = event.data.object;
            const failedOrderId = failedIntent.metadata.orderId;
            await Order.findByIdAndUpdate(failedOrderId, { status: 'Payment Failed' });
            console.log(`Payment for order ${failedOrderId} failed.`);
            break;
        default:
            console.log(`Unhandled event type ${event.type}`);
    }
    res.json({ received: true });
};