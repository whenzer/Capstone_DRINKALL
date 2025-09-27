import Product from "../models/product.model.js";

export const createProduct = async (req, res) => {
    const { } = req.body;
    

    try {
        const newProduct = new Product({  });
        await newProduct.save();
        res.json({ success: true, product: newProduct });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
}