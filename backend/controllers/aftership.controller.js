import { AfterShip } from "aftership";
import crypto from "crypto";
import Order from '../models/order.model.js';

const aftership = new AfterShip(process.env.AFTERSHIP_API_KEY);
const secret = process.env.AFTERSHIP_WEBHOOK_SECRET;

// Escape regex special characters in a string
const escapeRegex = (s) => String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Map normalized tag to a MongoDB update object
const getUpdateForTag = (nTag) => {
    if (!nTag) return null;
    if (nTag === 'intransit' || nTag === 'in_transit') return { status: 'In Transit' };
    if (nTag === 'outfordelivery' || nTag === 'out_for_delivery' || nTag === 'outfordeliver') return { status: 'Out for Delivery' };
    if (nTag === 'delivered') return { status: 'Delivered', deliveryDate: new Date() };
    return null;
};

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

        // Normalize helpers: remove non-alphanumeric and lowercase
        const normalizeTag = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
        const normalizeTracking = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');

        const nTag = normalizeTag(tag);
        const nTracking = normalizeTracking(trackingNumber);

        // Find order by a formatting-agnostic match: compare normalized versions.
        // We'll use a regex to match the stored `shippingTrackingNumber` after removing
        // non-alphanumeric characters and ignoring case. This avoids requiring a DB migration.
        // Build a regex that matches the normalized tracking anywhere in the stored string
        // but anchored to full match. Example tracking 'AB-123' -> normalized 'ab123' -> regex /^ab123$/i
        const trackingRegex = new RegExp(`^${nTracking}$`, 'i');

        // Since MongoDB regexes operate on the raw stored field, we perform a two-step query:
        // 1) try direct case-insensitive match (fast path)
        // 2) fallback to scanning candidates where alphanumeric-only form matches
        let updated = null;

        // Fast path: exact case-insensitive match
        updated = await Order.findOneAndUpdate({ shippingTrackingNumber: { $regex: `^${escapeRegex(trackingNumber)}$`, $options: 'i' } }, getUpdateForTag(nTag), { new: true });

        if (!updated) {
            // Slower but robust path: fetch orders where shippingTrackingNumber exists and compare
            // normalizations in JS to avoid complex MongoDB expressions.
            const candidates = await Order.find({ shippingTrackingNumber: { $exists: true, $ne: null } }).select('shippingTrackingNumber');
            for (const c of candidates) {
                if (normalizeTracking(c.shippingTrackingNumber) === nTracking) {
                    updated = await Order.findOneAndUpdate({ _id: c._id }, getUpdateForTag(nTag), { new: true });
                    break;
                }
            }
        }

        if (updated) {
            console.log(`✅ Order ${updated._id} updated to status ${updated.status}`);
        } else {
            console.log(`⚠️ No order found for tracking: ${trackingNumber}`);
        }
      }

      res.sendStatus(200);
    } catch (error) {
        console.error('Error processing Aftership webhook:', error);
        res.status(500).send('Internal Server Error');
    }
};
