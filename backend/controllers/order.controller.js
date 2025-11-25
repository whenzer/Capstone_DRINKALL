import Order from '../models/order.model.js';
import User from '../models/user.model.js';
import Product from '../models/product.model.js';
import stripe from 'stripe';
import {AfterShip} from 'aftership';
import dotenv from 'dotenv';
import Raffle from '../models/raffle.model.js';
import nodeGeocoder from 'node-geocoder';
dotenv.config();
const stripeClient = new stripe(process.env.STRIPE_API_KEY);
const afterShip = new AfterShip(process.env.AFTERSHIP_API_KEY);

// Geocoder setup
const geocoder = nodeGeocoder({
    provider: 'openstreetmap'
});

// Province to region mapping
const provinceToRegion = {
    // Luzon
    'Metro Manila': 'Luzon', 'NCR': 'Luzon', 'Manila': 'Luzon', 'Quezon City': 'Luzon', 'Makati': 'Luzon', 'Pasig': 'Luzon', 'Taguig': 'Luzon', 'Parañaque': 'Luzon', 'Las Piñas': 'Luzon', 'Muntinlupa': 'Luzon', 'Marikina': 'Luzon', 'Pasay': 'Luzon', 'Valenzuela': 'Luzon', 'Caloocan': 'Luzon', 'Malabon': 'Luzon', 'Navotas': 'Luzon', 'San Juan': 'Luzon',
    'Abra': 'Luzon', 'Apayao': 'Luzon', 'Baguio': 'Luzon', 'Benguet': 'Luzon', 'Ifugao': 'Luzon', 'Kalinga': 'Luzon', 'Mountain Province': 'Luzon',
    'Ilocos Norte': 'Luzon', 'Ilocos Sur': 'Luzon', 'La Union': 'Luzon', 'Pangasinan': 'Luzon',
    'Batanes': 'Luzon', 'Cagayan': 'Luzon', 'Isabela': 'Luzon', 'Nueva Vizcaya': 'Luzon', 'Quirino': 'Luzon',
    'Aurora': 'Luzon', 'Bataan': 'Luzon', 'Bulacan': 'Luzon', 'Nueva Ecija': 'Luzon', 'Pampanga': 'Luzon', 'Tarlac': 'Luzon', 'Zambales': 'Luzon',
    'Batangas': 'Luzon', 'Cavite': 'Luzon', 'Laguna': 'Luzon', 'Quezon': 'Luzon', 'Rizal': 'Luzon',
    'Albay': 'Luzon', 'Camarines Norte': 'Luzon', 'Camarines Sur': 'Luzon', 'Catanduanes': 'Luzon', 'Masbate': 'Luzon', 'Sorsogon': 'Luzon',
    'Marinduque': 'Luzon', 'Occidental Mindoro': 'Luzon', 'Oriental Mindoro': 'Luzon', 'Palawan': 'Luzon', 'Romblon': 'Luzon',
    // Visayas
    'Aklan': 'Visayas', 'Antique': 'Visayas', 'Capiz': 'Visayas', 'Guimaras': 'Visayas', 'Iloilo': 'Visayas', 'Negros Occidental': 'Visayas',
    'Bohol': 'Visayas', 'Cebu': 'Visayas', 'Negros Oriental': 'Visayas', 'Siquijor': 'Visayas',
    'Biliran': 'Visayas', 'Eastern Samar': 'Visayas', 'Leyte': 'Visayas', 'Northern Samar': 'Visayas', 'Samar': 'Visayas', 'Southern Leyte': 'Visayas',
    // Mindanao
    'Zamboanga del Norte': 'Mindanao', 'Zamboanga del Sur': 'Mindanao', 'Zamboanga Sibugay': 'Mindanao', 'City of Isabela': 'Mindanao',
    'Bukidnon': 'Mindanao', 'Camiguin': 'Mindanao', 'Lanao del Norte': 'Mindanao', 'Misamis Occidental': 'Mindanao', 'Misamis Oriental': 'Mindanao',
    'Davao de Oro': 'Mindanao', 'Davao del Norte': 'Mindanao', 'Davao del Sur': 'Mindanao', 'Davao Occidental': 'Mindanao', 'Davao Oriental': 'Mindanao', 'Davao City': 'Mindanao',
    'North Cotabato': 'Mindanao', 'Sarangani': 'Mindanao', 'South Cotabato': 'Mindanao', 'Sultan Kudarat': 'Mindanao', 'Cotabato City': 'Mindanao',
    'Agusan del Norte': 'Mindanao', 'Agusan del Sur': 'Mindanao', 'Dinagat Islands': 'Mindanao', 'Surigao del Norte': 'Mindanao', 'Surigao del Sur': 'Mindanao', 'Butuan City': 'Mindanao',
    'Basilan': 'Mindanao', 'Lanao del Sur': 'Mindanao', 'Maguindanao': 'Mindanao', 'Sulu': 'Mindanao', 'Tawi-Tawi': 'Mindanao'
};

// J&T Express shipping rates from Manila (NCR) based on weight in kg and destination region
const shippingRates = {
    Luzon: [
        { max: 0.5, fee: 85 },
        { max: 1, fee: 115 },
        { max: 3, fee: 155 },
        { max: 4, fee: 200 },
        { max: 5, fee: 220 },
        { max: 6, fee: 255 },
        { max: 7, fee: 295 },
        { max: 8, fee: 335 },
        { max: 9, fee: 375 },
        { max: 10, fee: 415 }
    ],
    Visayas: [
        { max: 0.5, fee: 95 },
        { max: 1, fee: 165 },
        { max: 3, fee: 190 },
        { max: 4, fee: 280 },
        { max: 5, fee: 320 },
        { max: 6, fee: 375 },
        { max: 7, fee: 435 },
        { max: 8, fee: 495 },
        { max: 9, fee: 555 },
        { max: 10, fee: 615 }
    ],
    Mindanao: [
        { max: 0.5, fee: 100 },
        { max: 1, fee: 180 },
        { max: 3, fee: 200 },
        { max: 4, fee: 300 },
        { max: 5, fee: 370 },
        { max: 6, fee: 435 },
        { max: 7, fee: 505 },
        { max: 8, fee: 575 },
        { max: 9, fee: 645 },
        { max: 10, fee: 715 }
    ]
};

function calculateShippingFee(totalWeightInGrams, region) {
    const totalWeightKg = totalWeightInGrams / 1000;
    const rates = shippingRates[region];
    if (!rates) return 0; // invalid region
    for (const tier of rates) {
        if (totalWeightKg <= tier.max) {
            return tier.fee;
        }
    }
    // For over 10kg, extrapolate using the per kg rate from the last tier (9-10kg)
    const lastTier = rates[rates.length - 1];
    const secondLastTier = rates[rates.length - 2];
    const perKgRate = lastTier.fee - secondLastTier.fee; // difference for 1kg
    const excessKg = totalWeightKg - lastTier.max;
    return lastTier.fee + (excessKg * perKgRate);
}

export const checkout = async (req, res) => {
    try {
    const user = await User.findById(req.user._id, 'cart age orders idcard idVerified').populate('cart.item', 'name price measurement image meta.category');
        // check stock availability
        if (!user.idcard) {
            return res.status(400).json({ success: false, message: "Please upload a valid ID in your profile to proceed with the order." });
        }
        if (!user.idVerified) {
            return res.status(400).json({ success: false, message: "Your ID is pending verification. Please wait until your ID is verified to proceed with the order." });
        }

        for (const selected of req.body.selectedItems) {
            const cartItem = user.cart.find(ci => ci._id.toString() === selected.cartId);
            if (!cartItem) {
                return res.status(400).json({ success: false, message: `Cart item with ID ${selected.cartId} not found` });
            }
            const product = await Product.findById(cartItem.item._id);
            if (!product) {
                return res.status(404).json({ success: false, message: `Product for cart item ID ${selected.cartId} not found` });
            }
            if (product.stock < cartItem.quantity) {
                return res.status(400).json({ success: false, message: `Insufficient stock for product ${product.name}` });
            }
        }
        let totalWeight = 0;
        // calculate total weight based on the cart.item.measurement.unit ( Valid units are: ml, milliliter, milliliters, l, liter, liters, cl, centiliter, centiliters, oz, fl oz)
        for (const selected of req.body.selectedItems) {
            const cartItem = user.cart.find(ci => ci._id.toString() === selected.cartId);
            const measurement = cartItem.item.measurement.unit.toLowerCase();
            const measurementValue = cartItem.item.measurement.num;
            let weightInGrams = 0;
            if (measurement.endsWith('ml') || measurement.endsWith('milliliter') || measurement.endsWith('milliliters')) {
                weightInGrams = parseFloat(measurementValue) * 1; // 1 ml = 1 g
            } else if (measurement.endsWith('l') || measurement.endsWith('liter') || measurement.endsWith('liters')) {
                weightInGrams = parseFloat(measurementValue) * 1000; // 1 l = 1000 g
            } else if (measurement.endsWith('cl') || measurement.endsWith('centiliter') || measurement.endsWith('centiliters')) {
                weightInGrams = parseFloat(measurementValue) * 10; // 1 cl = 10 g
            } else if (measurement.endsWith('oz') || measurement.endsWith('fl oz')) {
                weightInGrams = parseFloat(measurementValue) * 29.5735; // 1 oz = 29.5735 g
            }
            totalWeight += weightInGrams * cartItem.quantity;
        }

        // age verification for alcohol products
        const userDetails = await User.findById(req.user._id, 'age');
        const hasAlcohol = user.cart.some(cartItem => {
            const cat = cartItem?.item?.meta?.category || cartItem?.item?.category;
            return ['beer', 'wine', 'spirits'].includes(String(cat).toLowerCase()) &&
                req.body.selectedItems.some(selected => selected.cartId === cartItem._id.toString());
        });
        if (hasAlcohol && userDetails.age < 18) {
            return res.status(403).json({ success: false, message: "You must be at least 18 years old to purchase alcoholic products." });
        }
        // calculate shipping fee
        const userRegion = req.body.region;
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        if (!shippingRates[userRegion]){
            return res.status(400).json({ success: false, message: "Invalid shipping region" });
        }
        if (!user.cart || user.cart.length === 0) {
            return res.status(400).json({ success: false, message: "Cart is empty" });
        }

        

        const selectedCartItems = user.cart.filter(cartItem => 
            req.body.selectedItems.some(selected => selected.cartId === cartItem._id.toString())
        );
        if (selectedCartItems.length === 0) {
            return res.status(400).json({ success: false, message: "No valid cart items selected" });
        }
        // calculate total amount and prepare order items
        let totalAmount = selectedCartItems.reduce((acc, cartItem) => {
            return acc + (cartItem.item.price * cartItem.quantity);
        }, 0);
        const shippingFeeAmount = calculateShippingFee(totalWeight, userRegion);
        totalAmount += shippingFeeAmount;
        // if total amount is more than 999999 and payment method is card
        console.log("Total Amount: ", totalAmount);
        if (totalAmount > 999999 && req.body.paymentMethod === 'Card') {
            return res.status(400).json({ success: false, message: "For orders above ₱999,999, please choose Cash on Delivery as your payment method." });
        }

        // Geocode shipping address for validation and coordinates
        let shippingAddress = { ...req.body.shippingAddress };
        try {
            const fullAddress = `${shippingAddress.street}, ${shippingAddress.city}, ${shippingAddress.province}, ${shippingAddress.zipcode}, Philippines`;
            const geoResults = await geocoder.geocode(fullAddress);
            if (geoResults && geoResults.length > 0) {
                const geo = geoResults[0];
                shippingAddress.latitude = geo.latitude;
                shippingAddress.longitude = geo.longitude;
                // Optionally validate or update city/province if needed
                if (!shippingAddress.region) {
                    shippingAddress.region = provinceToRegion[shippingAddress.province] || userRegion;
                }
            } else {
                // If geocoding fails, still proceed but log
                console.warn('Geocoding failed for address:', fullAddress);
            }
        } catch (geoError) {
            console.warn('Geocoding error:', geoError.message);
            // Proceed without geocoding
        }

        // Optionally persist shipping address into user's saved addresses
        // if the frontend requested it via req.body.saveAddress.
        try {
            const saveAddress = !!req.body.saveAddress;
            const addressLabel = typeof req.body.addressLabel === 'string' && req.body.addressLabel.trim().length ? req.body.addressLabel.trim() : null;
            if (saveAddress) {
                // Load fresh user to modify shippingAddresses
                const userForSave = await User.findById(req.user._id);
                if (userForSave) {
                    // Compare normalized address uniqueness via street/city/province/zipcode
                    const exists = (userForSave.shippingAddresses || []).some(sa => {
                        return String(sa.street || '').trim().toLowerCase() === String(shippingAddress.street || '').trim().toLowerCase()
                            && String(sa.city || '').trim().toLowerCase() === String(shippingAddress.city || '').trim().toLowerCase()
                            && String(sa.province || '').trim().toLowerCase() === String(shippingAddress.province || '').trim().toLowerCase()
                            && String(sa.zipcode || '').trim().toLowerCase() === String(shippingAddress.zipcode || '').trim().toLowerCase();
                    });
                    if (!exists) {
                        // push new address
                        const addr = {
                            label: addressLabel || `${shippingAddress.city || ''} ${shippingAddress.province || ''}`.trim() || 'Saved address',
                            street: shippingAddress.street || '',
                            city: shippingAddress.city || '',
                            province: shippingAddress.province || '',
                            region: shippingAddress.region || req.body.region || 'Luzon',
                            zipcode: shippingAddress.zipcode || '',
                            country: shippingAddress.country || 'Philippines',
                            latitude: shippingAddress.latitude,
                            longitude: shippingAddress.longitude
                        };
                        userForSave.shippingAddresses = userForSave.shippingAddresses || [];
                        userForSave.shippingAddresses.push(addr);
                        await userForSave.save();
                    }
                }
            }
        } catch (saveErr) {
            console.warn('Failed to persist shipping address to user profile:', saveErr?.message || saveErr);
            // don't fail checkout on this
        }

        let orderPayload = {
            user: req.user._id,
            items: selectedCartItems.map(cartItem => ({
                productId: cartItem.item._id,
                quantity: cartItem.quantity,
                price: cartItem.item.price,
            })),
            shippingFee: shippingFeeAmount,
            totalAmount: totalAmount,
            shippingAddress: shippingAddress,
            deliveryDate: req.body.deliveryDate || null,
            shippingTrackingNumber: req.body.shippingTrackingNumber || null,
            paymentMethod: req.body.paymentMethod || 'Card',
            totalWeight
        };
        const order = new Order(orderPayload);
        
        await order.save();
        // stock update
        for (const cartItem of selectedCartItems) {
            const product = await Product.findById(cartItem.item._id);
            if (product) {
                product.stock = (product.stock || 0) - cartItem.quantity;
                await product.save();
            }
        }
        
        // Clear purchased items from cart
        user.cart = user.cart.filter(cartItem => 
            !req.body.selectedItems.some(selected => selected.cartId === cartItem._id.toString())
        );
        user.orders.push(order._id);
        await user.save();
        if(order.paymentMethod === 'Cash on Delivery'){
            return res.status(200).json({ success: true, message: "Order placed successfully", orderId: order._id });
        }
        // Payment processing with Stripe
        const paymentIntent = await stripeClient.paymentIntents.create({
            amount: Math.round(order.totalAmount * 100), // amount in cents
            currency: 'php',
            payment_method_types: ['card'],
            metadata: { orderId: order._id.toString() }
        });

        // save payment intent id to order
        order.paymentIntentId = paymentIntent.id;
        await order.save();

        // Send client secret to frontend
        res.status(200).json({ success: true, clientSecret: paymentIntent.client_secret, orderId: order._id });

    } catch (error) {
        console.error("Error fetching user cart:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const checkoutPickup = async (req, res) => {
    // Similar to checkout but without shipping fee and address
    try {
        const user = await User.findById(req.user._id, 'cart age orders idcard idVerified').populate('cart.item', 'name price measurement image meta.category');
        // check stock availability
        if (!user.idcard) {
            return res.status(400).json({ success: false, message: "Please upload a valid ID in your profile to proceed with the order." });
        }
        if (!user.idVerified) {
            return res.status(400).json({ success: false, message: "Your ID is pending verification. Please wait until your ID is verified to proceed with the order." });
        }
        for (const selected of req.body.selectedItems) {
            const cartItem = user.cart.find(ci => ci._id.toString() === selected.cartId);
            if (!cartItem) {
                return res.status(400).json({ success: false, message: `Cart item with ID ${selected.cartId} not found` });
            }
            const product = await Product.findById(cartItem.item._id);
            if (!product) {
                return res.status(404).json({ success: false, message: `Product for cart item ID ${selected.cartId} not found` });
            }
            if (product.stock < cartItem.quantity) {
                return res.status(400).json({ success: false, message: `Insufficient stock for product ${product.name}` });
            }
        }
        // age verification for alcohol products
        const userDetails = await User.findById(req.user._id, 'age');
        const hasAlcohol = user.cart.some(cartItem => {
            const cat = cartItem?.item?.meta?.category || cartItem?.item?.category;
            return ['beer', 'wine', 'spirits'].includes(String(cat).toLowerCase()) &&
                req.body.selectedItems.some(selected => selected.cartId === cartItem._id.toString());
        });
        if (hasAlcohol && userDetails.age < 18) {
            return res.status(403).json({ success: false, message: "You must be at least 18 years old to purchase alcoholic products." });
        }
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        if (!user.cart || user.cart.length === 0) {
            return res.status(400).json({ success: false, message: "Cart is empty" });
        }
        const selectedCartItems = user.cart.filter(cartItem => 
            req.body.selectedItems.some(selected => selected.cartId === cartItem._id.toString())
        );
        if (selectedCartItems.length === 0) {
            return res.status(400).json({ success: false, message: "No valid cart items selected" });
        }
        // calculate total amount and prepare order items
        let totalAmount = selectedCartItems.reduce((acc, cartItem) => {
            return acc + (cartItem.item.price * cartItem.quantity);
        }, 0);

        // calculate total weight for the order (same units logic as checkout)
        let totalWeight = 0;
        for (const cartItem of selectedCartItems) {
            const measurement = cartItem.item.measurement;
            if (!measurement || typeof measurement === 'string') continue;
            const unit = String(measurement.unit || '').toLowerCase();
            const num = parseFloat(measurement.num || 0) || 0;
            let weightInGrams = 0;
            if (unit.endsWith('ml') || unit === 'milliliter' || unit === 'milliliters') {
                weightInGrams = num * 1;
            } else if (unit.endsWith('l') || unit === 'liter' || unit === 'liters') {
                weightInGrams = num * 1000;
            } else if (unit.endsWith('cl') || unit === 'centiliter' || unit === 'centiliters') {
                weightInGrams = num * 10;
            } else if (unit === 'oz' || unit === 'fl oz') {
                weightInGrams = num * 29.5735;
            }
            totalWeight += weightInGrams * cartItem.quantity;
        }
        let orderPayload = {
            user: req.user._id,
            items: selectedCartItems.map(cartItem => ({
                productId: cartItem.item._id,
                quantity: cartItem.quantity,
                price: cartItem.item.price,
            })),
            shippingFee: 0,
            totalAmount: totalAmount,
            paymentMethod: 'Pick Up',
            totalWeight,
        };
        // Mark this order as for in-store pickup
        orderPayload.status = 'For Pickup';
        const order = new Order(orderPayload);
        await order.save();
        // stock update (same as delivery flow)
        for (const cartItem of selectedCartItems) {
            const product = await Product.findById(cartItem.item._id);
            if (product) {
                product.stock = (product.stock || 0) - cartItem.quantity;
                await product.save();
            }
        }

        // Remove purchased items from cart
        user.cart = user.cart.filter(cartItem => 
            !req.body.selectedItems.some(selected => selected.cartId === cartItem._id.toString())
        );
        // push order id into user's orders
        user.orders = user.orders || [];
        user.orders.push(order._id);
        await user.save();

        // Return minimal payload similar to checkout
        res.status(201).json({ success: true, orderId: order._id, order });
    } catch (error) {
        console.error("Error during pickup checkout:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const payExistingOrder = async (req, res) => {
    const { orderId } = req.params;
    try {
        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }
        if (order.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: "Unauthorized access to this order" });
        }
        if (order.paymentMethod === 'Cash on Delivery') {
            return res.status(400).json({ success: false, message: "This order is set for Cash on Delivery" });
        }
        const paymentIntent = await stripeClient.paymentIntents.retrieve(order.paymentIntentId);
        if (paymentIntent.status === 'succeeded') {
            return res.status(400).json({ success: false, message: "Order is already paid" });
        }
        if (!paymentIntent) {
            // create new payment intent
            const newPaymentIntent = await stripeClient.paymentIntents.create({
                amount: Math.round(order.totalAmount * 100), // amount in cents
                currency: 'php',
                payment_method_types: ['card'],
                metadata: { orderId: order._id.toString() }
            });
            order.paymentIntentId = newPaymentIntent.id;
            await order.save();
            return res.status(200).json({ success: true, clientSecret: newPaymentIntent.client_secret });
        }
        if (paymentIntent.status === 'canceled') {
            const newPaymentIntent = await stripeClient.paymentIntents.create({
                amount: Math.round(order.totalAmount * 100), // amount in cents
                currency: 'php',
                payment_method_types: ['card'],
                metadata: { orderId: order._id.toString() }
            });
            order.paymentIntentId = newPaymentIntent.id;
            await order.save();
            return res.status(200).json({ success: true, clientSecret: newPaymentIntent.client_secret });
        }
        res.status(200).json({ success: true, clientSecret: paymentIntent.client_secret });
    } catch (error) {
        console.error("Error processing payment for existing order:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const getUserOrders = async (req, res) => {
    try {
        // const orders = await Order.find({ user: req.user._id }, '-paymentIntentId')
        // .populate('items.productId', 'name price measurement image').sort({ createdAt: -1 });
        const user = await User.findById(req.user._id, 'orders')
            .populate({
                path: 'orders',
                populate: {
                    path: 'items.productId',
                    select: 'name price measurement image'
                }
            });
        res.status(200).json({ success: true, orders: user.orders });
    }
    catch (error) {
        console.error("Error fetching user orders:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const trackShipment = async (req, res) => {
    const { orderId } = req.params;
    try {
        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }
        if (order.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: "Unauthorized access to this order" });
        }
        if (!order.shippingTrackingNumber || !order.slug) {
            return res.status(400).json({ success: false, message: "No tracking information available for this order" });
        }
        const trackingInfo = await afterShip.tracking.getTracking({
            slug: order.slug,
            tracking_number: order.shippingTrackingNumber
        });
        res.status(200).json({ success: true, trackingInfo });
    } catch (error) {
        console.error("Error tracking shipment:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const getOrderReceipt = async (req, res) => {
    const { orderId } = req.params;
    try {
        const order = await Order.findById(orderId);
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
        if (order.user.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Unauthorized' });
        if (order.paymentMethod !== 'Card') return res.status(400).json({ success: false, message: 'No card receipt for this order' });
        if (!order.paymentIntentId) return res.status(404).json({ success: false, message: 'Payment intent not found' });
        try {
            const pi = await stripeClient.paymentIntents.retrieve(order.paymentIntentId);
            let charge = null;
            // Prefer latest_charge id if present (some PI shapes include latest_charge but empty charges.data)
            if (pi?.latest_charge) {
                try {
                    charge = await stripeClient.charges.retrieve(pi.latest_charge);
                } catch (err) {
                    console.warn('Failed to retrieve charge via latest_charge id, falling back to charges.data', err);
                }
            }
            // fallback to charges.data[0]
            if (!charge && pi?.charges?.data && pi.charges.data.length) {
                charge = pi.charges.data[0];
            }
            const receiptUrl = charge?.receipt_url || null;
            if (!receiptUrl) return res.status(404).json({ success: false, message: 'Receipt not available' });
            return res.status(200).json({ success: true, receiptUrl });
        } catch (err) {
            console.error('Error fetching payment intent/charge:', err);
            return res.status(500).json({ success: false, message: 'Failed to retrieve receipt' });
        }
    } catch (error) {
        console.error('Error in getOrderReceipt:', error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

export const cancelOrder = async (req, res) => {
    const { orderId } = req.params;
    try {
        const order = await Order.findById(orderId);
        //participants.order
        const raffle = await Raffle.findOne({ 'participants.order': orderId });
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }
        if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: "Unauthorized access to this order" });
        }
        if (order.status === 'Paid') {
        try {
            const paymentIntent = await stripeClient.paymentIntents.retrieve(order.paymentIntentId);

            if (paymentIntent?.status === 'succeeded') {
            // Check if refund already exists
            const existingRefunds = await stripeClient.refunds.list({
                payment_intent: order.paymentIntentId,
                limit: 1,
            });

            if (existingRefunds.data.length > 0) {
                return res.status(400).json({
                success: false,
                message: "Order already refunded",
                });
            }

            // Create refund
            const refund = await stripeClient.refunds.create({
                payment_intent: order.paymentIntentId,
                reason: 'requested_by_customer', // 'order_cancellation' isn’t a valid Stripe reason
            });

            // Update order after successful refund
            order.status = 'Cancelled';
            order.refundId = refund.id;
            await order.save();
            if (raffle) {
                // Remove participant from raffle
                raffle.participants = raffle.participants.filter(p => p.order.toString() !== orderId);
                await raffle.save();
            }
            return res.status(200).json({
                success: true,
                message: "Order cancelled and refunded successfully",
                refund,
            });
            } else {
            return res.status(400).json({
                success: false,
                message: "Payment not eligible for refund",
            });
            }
        } catch (error) {
            console.error("Refund error:", error);
            return res.status(500).json({
            success: false,
            message: "An error occurred while processing the refund",
            error: error.message,
            });
        }
        }
        else if (order.status === 'Pending' || order.status === 'For Pickup') {
            if (raffle) {
                // Remove participant from raffle
                raffle.participants = raffle.participants.filter(p => p.order.toString() !== orderId);
                await raffle.save();
            }
            order.status = 'Cancelled';
            await order.save();
            return res.status(200).json({ success: true, message: "Order cancelled successfully" });
        } else {
            return res.status(400).json({ success: false, message: "Order cannot be cancelled at this stage" });
        }
    } catch (error) {
        console.error("Error cancelling order:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
}