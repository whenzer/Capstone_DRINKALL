import axios from 'axios';
import Order from '../models/order.model.js';
import User from '../models/user.model.js';

export const checkout = async (req, res) => {
    const shippingFee = {
        Luzon: 100,
        Visayas: 200,
        Mindanao: 250
    };
    try {
        
        const user = await User.findById(req.user._id, 'cart').populate('cart.item', 'name price measurement image');
        // calculate shipping fee
        const userRegion = req.body.region;
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        const selectedCartItems = user.cart.filter(cartItem => 
            req.body.selectedItems.some(selected => selected.cartId === cartItem._id.toString())
        );

        let orderPayload = {
            user: req.user._id,
            items: selectedCartItems.map(cartItem => ({
                productId: cartItem.item._id,
                quantity: cartItem.quantity,
                price: cartItem.item.price,
            })),
            shippingFee: shippingFee[userRegion] || 0,
            totalAmount: 0,
            shippingAddress: req.body.shippingAddress,
            deliveryDate: req.body.deliveryDate || null,
            shippingTrackingNumber: req.body.shippingTrackingNumber || null
        };
        const order = new Order(orderPayload);
        
        await order.save();
        // Clear purchased items from cart
        user.cart = user.cart.filter(cartItem => 
            !req.body.selectedItems.some(selected => selected.cartId === cartItem._id.toString())
        );
        await user.save();
        res.status(200).json({ success: true, order });
    } catch (error) {
        console.error("Error fetching user cart:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
}