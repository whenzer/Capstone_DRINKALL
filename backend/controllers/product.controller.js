import Product from '../models/product.model.js';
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
        const products = await Product.find();
        res.status(200).json({ success: true, data: products });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}