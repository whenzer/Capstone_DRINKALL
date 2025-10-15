import { AfterShip } from "aftership";
import crypto from "crypto";
import Order from '../models/order.model.js';

const aftership = new AfterShip(process.env.AFTERSHIP_API_KEY);
const signatureHeader = process.env.AFTERSHIP_WEBHOOK_SECRET;

export const handleAftershipWebhook = async (req, res) => {
    const signature = req.headers['aftership-signature'];
    const payload = req.body;

    try {
        // Verify the signature
        const expectedSignature = crypto.createHmac('sha256', signatureHeader)
            .update(payload)
            .digest('hex');

        if (signature !== expectedSignature) {
            console.error('Invalid Aftership webhook signature');
            return res.status(400).send('Invalid signature');
        }

        // Process the webhook payload
        const { event, data } = payload;
        // Only handle tracking updates
      if (data.event === "tracking_update") {
        const tracking = data.msg.tracking;
        const trackingNumber = tracking.tracking_number;
        const tag = tracking.tag; // Example: "Delivered", "InTransit", etc.

        console.log(`📦 Tracking ${trackingNumber} is now ${tag}`);

        // If delivered → update order status
        if (tag === "Delivered") {
          const updated = await Order.findOneAndUpdate({ shippingTrackingNumber: trackingNumber }, { status: "Delivered" }, { new: true });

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
