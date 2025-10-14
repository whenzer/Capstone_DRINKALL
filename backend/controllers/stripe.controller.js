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
    console.log('Received Stripe event:', event.type);
    // Handle the event
    switch (event.type) {
        case 'payment_intent.succeeded':
            console.log('PaymentIntent was successful!');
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
        case 'charge.refunded':
            const charge = event.data.object;
            const refundedOrderId = charge.metadata.orderId;
            await Order.findByIdAndUpdate(refundedOrderId, { status: 'Refunded' });
            console.log(`Charge for order ${refundedOrderId} was refunded.`);
            break;
        // ... handle other event types
        default:
            console.log(`Unhandled event type ${event.type}`);
    }
    res.json({ received: true });
};