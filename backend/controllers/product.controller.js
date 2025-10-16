import Product from '../models/product.model.js';
import Order from '../models/order.model.js';
import cloudinary from '../config/cloudinary.js';

export const createProduct = async (req, res) => {
    try {
        const product = req.body;
        if (!product.name || !product.description || !product.category || !product.price || !product.measurement) {
            return res.status(400).json({ success: false, message: "All fields are required" });
        }
        // validate image base64
        if (!product.image || !product.image.startsWith('data:image/')) {
            return res.status(400).json({ success: false, message: "Invalid image format" });
        }
        const result = await cloudinary.uploader.upload(product.image, {
            folder: 'drinkall_products'
        });
        product.image = result.secure_url;
        const newProduct = new Product(product);
        await newProduct.save();
        res.status(201).json({ success: true, message: "Product created successfully", product: newProduct });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find().populate('ratings.userId', 'firstname lastname');
        res.status(200).json({ success: true, data: products });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const getProductById = async (req, res) => {
    const { id } = req.params;
    try {
        // populate the ratings userId field with firstname and lastname
        const product = await Product
            .findById(id)
            .populate('ratings.userId', 'firstname lastname');
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }
        res.status(200).json({ success: true, data: product });
    }
    catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const getProductsByCategory = async (req, res) => {
    const { category } = req.params;
    try {
        const products = await Product.find({ category });
        res.status(200).json({ success: true, data: products });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const rateProduct = async (req, res) => {
    const { productId } = req.params; // product id
    const { orderId, star, review } = req.body; // from request body
    if (!orderId || !star) {
        return res.status(400).json({ success: false, message: "Order ID and star rating are required" });
    }
    try {
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }
        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }
        if (order.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: "You can only rate products from your own orders" });
        }
        if (order.status !== 'Delivered') {
            return res.status(400).json({ success: false, message: "You can only rate products from delivered orders" });
        }
        // check if the product was part of the order
        const productInOrder = order.items.some(item => item.productId.toString() === productId);
        if (!productInOrder) {
            return res.status(400).json({ success: false, message: "This product was not part of the specified order" });
        }
        // check if user already rated this product for this order
        const alreadyRated = order.items.some(item => item.productId.toString() === productId && item.rated);
        if (alreadyRated) {
            return res.status(400).json({ success: false, message: "You have already rated this product for the given order" });
        }
        product.ratings.push({ orderId, userId: req.user._id, rating: { star, review } });
        await product.save();
        order.items = order.items.map(item => {
            if (item.productId.toString() === productId) {
                item.rated = true;
            }
            return item;
        });
        await order.save();
        res.status(200).json({ success: true, message: "Product rated successfully", data: product });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}
