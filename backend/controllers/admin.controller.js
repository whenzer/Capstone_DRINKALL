import Order from '../models/order.model.js';
import User from '../models/user.model.js';
import Product from '../models/product.model.js';
import {AfterShip} from 'aftership';
import dotenv from 'dotenv';
dotenv.config();

const afterShip = new AfterShip(process.env.AFTERSHIP_API_KEY);
export const adminController = (req, res) => {
    res.status(200).json({ success: true, message: "welcome to Admin Panel!", user: req.user });
}

export const shipOrder = async (req, res) => {
    const { id } = req.params;
    const { slug, trackingNumber } = req.body;

    try {
        // Find the order by ID
        const order = await Order.findById(id);
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }
        // Create a tracking entry using AfterShip
        const trackingData = await afterShip.tracking.createTracking({
            slug,
            tracking_number: trackingNumber
        });
        if (!trackingData) {
            return res.status(500).json({ success: false, message: "Failed to create tracking entry" });
        }
        // Update the order status and tracking number
        order.status = "Shipped";
        order.shippingTrackingNumber = trackingNumber;
        order.slug = slug;
        await order.save();
        res.status(200).json({ success: true, message: "Order shipped successfully", trackingData });
    } catch (error) {
        console.error("Error shipping order:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('user', 'firstname middlename lastname email contact address age')
            .populate('items.productId', 'name price measurement image category');
        res.status(200).json({ success: true, orders });
    } catch (error) {
        console.error("Error fetching orders:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const updateProductStock = async (req, res) => {
    const { productId } = req.params;
    const { quantity } = req.body;
    try {
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }
        product.stock = quantity;
        await product.save();
        res.status(200).json({ success: true, message: "Product stock updated successfully" });
    } catch (error) {
        console.error("Error updating product stock:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

