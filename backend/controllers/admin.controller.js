import Order from '../models/order.model.js';
import User from '../models/user.model.js';
import Product from '../models/product.model.js';
import {AfterShip} from 'aftership';
import dotenv from 'dotenv';
import cloudinary from '../config/cloudinary.js';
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
        if (order.status === "Pending" || order.status === "Processing" || order.status === "Paid") {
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
        }
        return res.status(400).json({ success: false, message: "Order is already shipped." });
        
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

export const getOrderById = async (req, res) => {
    const { id } = req.params;
    try {
        const order = await Order.findById(id)
            .populate('user', 'firstname middlename lastname email contact address age')
            .populate('items.productId', 'name price measurement image category');
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }
        res.status(200).json({ success: true, order });
    } catch (error) {
        console.error("Error fetching order:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const deleteProduct = async (req, res) => {
    const { id } = req.params;
    try {
        const product = await Product.findByIdAndDelete(id);
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }
        res.status(200).json({ success: true, message: "Product deleted successfully" });
    } catch (error) {
        console.error("Error deleting product:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const updateProduct = async (req, res) => {
    // able to update name, description, category, price, image(delete old image and upload new one, the old image is a cloudinary link), measurement, origin and stock
    const { id } = req.params;
    const { name, description, category, price, measurement, origin, stock, image } = req.body;
    try {
        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }
        // Update fields if provided
        if (name) product.name = name;
        if (description) product.description = description;
        if (category) product.category = category;
        if (price || price === 0) product.price = price;
        if (measurement) product.measurement = measurement;
        if (origin) product.origin = origin;
        if (stock || stock === 0) product.stock = stock;
        if (image) {
            // the old image is a cloudinary link like: https://res.cloudinary.com/dxl8wkxeh/image/upload/v1760679964/drinkall_products/ujdj4mqauiozw3j62tft.png
            const imageUrl = product.image;
            const publicId = imageUrl
            .split('/')
            .slice(-2) // gets last 2 segments: folder + filename.ext
            .join('/')
            .split('.')[0]; // remove .png or .jpg

            await cloudinary.uploader.destroy(publicId);

            const uploadResult = await cloudinary.uploader.upload(image, {
                folder: 'drinkall_products'
            });
            product.image = uploadResult.secure_url;
        }
        await product.save();
        res.status(200).json({ success: true, message: "Product updated successfully", product });
    } catch (error) {
        console.error("Error updating product:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const markOrderAsProcessing = async (req, res) => {
    const { id } = req.params;
    try {
        const order = await Order.findById(id);
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }
        if (order.status !== "Paid" && order.paymentMethod === "Card") {
            return res.status(400).json({ success: false, message: "Card payment but not yet paid" });
        }
        order.status = "Processing";
        await order.save();
        res.status(200).json({ success: true, message: "Order marked as Processing" });
    }
    catch (error) {
        console.error("Error updating order status:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}