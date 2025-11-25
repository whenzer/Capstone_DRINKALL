import Product from '../models/product.model.js';
import Order from '../models/order.model.js';
import cloudinary from '../config/cloudinary.js';
import Collection from '../models/collection.model.js';
import { addItemToCollection } from './collection.controller.js';

export const createProduct = async (req, res) => {
    try {
        const body = req.body || {};

        // Coerce meta fields from legacy flat payloads
        const meta = {
            category: body?.meta?.category || body.category,
            subcategory: body?.meta?.subcategory ?? body.subcategory,
            collection: body?.meta?.collection ?? body.collection,
            tags: Array.isArray(body?.meta?.tags)
                ? body.meta.tags
                : (Array.isArray(body.tags) ? body.tags : [])
        };

        // Basic validation
        if (!body.name || !body.description || !meta.category) {
            return res.status(400).json({ success: false, message: "name, description and meta.category are required" });
        }
        // If a collection is provided, make sure it exists. We'll add the product
        // to the collection after we create the product (newProduct is created later).
        let collectionExists = null;
        if (meta.collection) {
            collectionExists = await Collection.findById(meta.collection);
            if (!collectionExists) {
                return res.status(400).json({ success: false, message: "Invalid collection ID" });
            }
        }

        // Measurement: expects { num, unit }. If string provided, attempt to parse like "750ml" or "750 ml"
        let measurement = body.measurement;
        if (measurement && typeof measurement === 'string') {
            const m = measurement.trim();
            const match = m.match(/^(\d+(?:\.\d+)?)\s*([a-zA-Z\s]+)$/);
            if (match) {
                measurement = { num: Number(match[1]), unit: match[2].trim() };
            }
        }
        if (!measurement || typeof measurement !== 'object' || typeof measurement.num !== 'number' || !measurement.unit) {
            return res.status(400).json({ success: false, message: "measurement must be an object { num:number, unit:string }" });
        }

        // validate image (allow base64 data URL or an existing Cloudinary URL)
        if (!body.image) {
            return res.status(400).json({ success: false, message: "Image is required" });
        }
        const img = String(body.image || '');
        const isDataUrl = img.startsWith('data:image/');
        const isCloudinaryUrl = /^https?:\/\/res\.cloudinary\.com\//i.test(img);
        if (!isDataUrl && !isCloudinaryUrl) {
            return res.status(400).json({ success: false, message: "Invalid image format. Provide a base64 data URL or a Cloudinary URL." });
        }

        let imageUrl = img;
        if (isDataUrl) {
            const result = await cloudinary.uploader.upload(img, { folder: 'drinkall_products' });
            imageUrl = result.secure_url;
        }

        const doc = {
            name: body.name,
            description: body.description,
            meta,
            price: typeof body.price === 'number' ? body.price : 0,
            image: imageUrl,
            stock: typeof body.stock === 'number' ? body.stock : 0,
            measurement,
            origin: body.origin,
            isFeatured: !!body.isFeatured,
            featuredRank: typeof body.featuredRank === 'number' ? body.featuredRank : null,
        };

        const newProduct = new Product(doc);
        await newProduct.save();
        // add to collection only after the product exists
        if (meta.collection && collectionExists) {
            try {
                await addItemToCollection(meta.collection, newProduct._id);
            } catch (err) {
                // don't break product creation if collection add fails, but log
                console.error('Failed to add product to collection', err);
            }
        }
        res.status(201).json({ success: true, message: "Product created successfully", product: newProduct });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find().populate('ratings.userId', 'firstname lastname').populate('meta.collection', 'title').lean();
        
        const sanitized = products.map(product => {
            product.meta.collection = product.meta.collection ? product.meta.collection.title : null;
        product.ratings = product.ratings.map(r => {
            if (r.anonymous) {
            r.userId = null; // or delete r.userId;
            }
            return r;
        });
        return product;
        });
        
        res.status(200).json({ success: true, data: sanitized });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const getProductById = async (req, res) => {
    const { id } = req.params;
    try {
        // populate the ratings userId field with firstname and lastname
        const product = await Product.findById(id).populate('ratings.userId', 'firstname lastname').populate('meta.collection', 'title').lean();
        product.meta.collection = product.meta.collection ? product.meta.collection.title : null;
        product.ratings = product.ratings.map(r => {
            if (r.anonymous) {
                r.userId = null; // or delete r.userId;
            }
            return r;
        });
        const sanitized = product;
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }
        res.status(200).json({ success: true, data: sanitized  });
    }
    catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const getProductsByCategory = async (req, res) => {
    const { category } = req.params;
    try {
        const products = await Product.find({ 'meta.category': category });
        res.status(200).json({ success: true, data: products });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const rateProduct = async (req, res) => {
    const { productId } = req.params; // product id
    const { orderId, star, review, anonymous } = req.body; // from request body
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
        if (order.status !== 'Delivered' && order.status !== 'Picked Up') {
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
        if (anonymous) {
            // push rating with anonymous flag
            product.ratings.push({ orderId, userId: req.user._id, rating: { star, review }, anonymous: true });
        } else {
            product.ratings.push({ orderId, userId: req.user._id, rating: { star, review }, anonymous: false });
        }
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
