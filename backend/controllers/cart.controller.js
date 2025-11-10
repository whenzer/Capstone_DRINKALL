import User from '../models/user.model.js';
import Product from '../models/product.model.js';

export const addToCart = async (req, res) => {
    const { productId, quantity } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
        return res.status(404).json({ success: false, message: "Product not found" });
    }
    if (product.stock < quantity) {
        return res.status(400).json({ success: false, message: "Insufficient product stock" });
    }
    if (!productId || !quantity || quantity < 1) {
        return res.status(400).json({ success: false, message: "Product ID and valid quantity are required" });
    }
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        const existingItemIndex = user.cart.findIndex(item => item.item.toString() === productId);
        if (existingItemIndex > -1) {
            if (user.cart[existingItemIndex].quantity + quantity > product.stock) {
                return res.status(400).json({ success: false, message: "Insufficient stock available" });
            }
            user.cart[existingItemIndex].quantity += quantity;
        } 
        else {
            user.cart.push({ item: productId, quantity });
        }
        await user.save();
        res.status(200).json({ success: true, message: "Item added to cart"});
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
};

export const viewCart = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('cart.item', '-__v -stock -createdAt -updatedAt -ratings');
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        res.status(200).json({ success: true, cart: user.cart });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
};

export const removeFromCart = async (req, res) => {
    const productId = req.params.id;
    if (!productId) {
        return res.status(400).json({ success: false, message: "Product ID is required" });
    }
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        user.cart = user.cart.filter(item => item.item.toString() !== productId);
        await user.save();
        res.status(200).json({ success: true, message: "Item removed from cart", cart: user.cart });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
};

export const updateCartItem = async (req, res) => {
    const productId = req.params.id;
    const { quantity } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
        return res.status(404).json({ success: false, message: "Product not found" });
    }
    if (product.stock < quantity) {
        return res.status(400).json({ success: false, message: "Insufficient product stock" });
    }
    if (!productId || !quantity || quantity < 1) {
        return res.status(400).json({ success: false, message: "Product ID and valid quantity are required" });
    }
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        const itemIndex = user.cart.findIndex(item => item.item.toString() === productId);
        if (itemIndex === -1) {
            return res.status(404).json({ success: false, message: "Item not found in cart" });
        }
        
        user.cart[itemIndex].quantity = quantity;
        await user.save();
        res.status(200).json({ success: true, message: "Cart item updated", cart: user.cart });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
};

export const deleteCart = async (req, res) => {
    const cartId = req.params.cartId;
    if (!cartId) {
        return res.status(400).json({ success: false, message: "Cart ID is required" });
    }
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        user.cart = user.cart.filter(item => String(item._id) !== String(cartId));
        await user.save();
        res.status(200).json({ success: true, message: "Cart deleted successfully", cart: user.cart });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
};