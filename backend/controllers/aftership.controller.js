import { AfterShip } from "aftership";
import crypto from "crypto";
import Order from '../models/order.model.js';

const aftership = new AfterShip(process.env.AFTERSHIP_API_KEY);
const secret = process.env.AFTERSHIP_WEBHOOK_SECRET;

export const handleAftershipWebhook = async (req, res) => {
    const signature = req.get("Aftership-Hmac-Sha256") || req.headers["aftership-hmac-sha256"];
    const rawPayload = req.body;

    try {
        // Verify the signature
        const expectedSignature = crypto.createHmac('sha256', secret)
            .update(rawPayload)
            .digest('base64');
        if (signature !== expectedSignature) {
            console.error('Invalid Aftership webhook signature');
            return res.status(400).send('Invalid signature');
        }
        // Process the webhook payload
        const payload = JSON.parse(rawPayload.toString());
        // Only handle tracking updates
        if (payload.event === "tracking_update") {
            const trackingNumber = payload.msg.tracking_number;
            const tag = payload.msg.tag; // Example: "Delivered", "InTransit", etc.

        console.log(`📦 Tracking ${trackingNumber} is now ${tag}`);

        if (tag === "InTransit") {
            const updated = await Order.findOneAndUpdate({ shippingTrackingNumber: trackingNumber }, { status: "In Transit" }, { new: true });

            if (updated) {
                console.log(`✅ Order ${updated._id} marked as In Transit`);
            } else {
                console.log(`⚠️ No order found for tracking: ${trackingNumber}`);
            }
        }

        if(tag === "OutForDelivery") {
            const updated = await Order.findOneAndUpdate({ shippingTrackingNumber: trackingNumber }, { status: "Out for Delivery" }, { new: true });
            if (updated) {
                console.log(`✅ Order ${updated._id} marked as Out for Delivery`);
            }
            else {
                console.log(`⚠️ No order found for tracking: ${trackingNumber}`);
            }
        }
        
        if (tag === "Delivered") {
          const updated = await Order.findOneAndUpdate({ shippingTrackingNumber: trackingNumber }, { status: "Delivered", deliveryDate: new Date() }, { new: true });

          if (updated) {
            console.log(`✅ Order ${updated._id} marked as Delivered`);
          } else {
            console.log(`⚠️ No order found for tracking: ${trackingNumber}`);
          }
        }
      }

      res.sendStatus(200);
    } catch (error) {
        console.error('Error processing Aftership webhook:', error);
        res.status(500).send('Internal Server Error');
    }
};
