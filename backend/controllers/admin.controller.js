import Order from '../models/order.model.js';
import User from '../models/user.model.js';
import AdminAudit from '../models/adminAudit.model.js';
import Product from '../models/product.model.js';
import RestockHistory from '../models/restock.model.js';
import Collection from '../models/collection.model.js';
import {AfterShip} from 'aftership';
import dotenv from 'dotenv';
import cloudinary from '../config/cloudinary.js';
import Stripe from 'stripe';
import { generateShipmentShippingEmailTemplate } from '../config/gen.js';
import nodemailer from 'nodemailer';
import mongoose from 'mongoose';
dotenv.config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});
const afterShip = new AfterShip(process.env.AFTERSHIP_API_KEY);
const stripe = new Stripe(process.env.STRIPE_API_KEY);
export const adminController = (req, res) => {
    res.status(200).json({ success: true, message: "welcome to Admin Panel!", user: req.user });
}
export const handlePickupOrder = async (req, res) => {
    const { orderId } = req.params;
    try {
        // Find the order by ID
        const order = await Order.findById(orderId).populate('user', 'firstname middlename lastname email');
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }
        if ( order.status === "Ready For Pickup") {
            // Update the order status to Picked Up
            order.status = "Picked Up";
            await order.save();
            const fullName = `${order.user.firstname} ${order.user.middlename} ${order.user.lastname}`;
            // Send pickup confirmation email
            const emailContent = `<!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Order Pickup Confirmation</title>
                <style>
                    body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
                    .container { max-width: 600px; margin: 20px auto; background-color: #ffffff; padding: 20px; border-radius: 8px; }
                    .header { text-align: center; padding-bottom: 20px; }
                    .header h1 { color: #333333; }
                    .content { line-height: 1.6; color: #555555; }
                    .footer { text-align: center; padding-top: 20px; font-size: 12px; color: #999999; }
                    </style>
                    </head>
                    <body>
                    <div class="container">
                        <div class="header">
                            <h1>Thank You for Picking Up Your Order!</h1>
                            </div>
                            <div class="content">
                                <p>Dear ${fullName},</p>
                                <p>We are pleased to inform you that your order with Order ID: <strong>${order._id}</strong> has been successfully picked up.</p>
                                <p>We appreciate your business and hope you enjoy your purchase!</p>
                                <p>If you have any questions or need further assistance, please do not hesitate to contact our support team.</p>
                                <p>Best regards,<br/>DRINKALL Team</p>
                                </div>
                                <div class="footer">
                                    <p>&copy; ${new Date().getFullYear()} DRINKALL. All rights reserved.</p>
                                    </div>
                                    </div>
                                    </body>
                                    </html>`;
            // Here you would send the email using your preferred email service
            await transporter.sendMail({
                from: "DRINKALL - Order Pickup Confirmation <no-reply@drinkall.vercel.app>",
                to: order.user.email,
                subject: 'Your Order Has Been Picked Up!',
                html: emailContent
            });
            return res.status(200).json({ success: true, message: "Order marked as picked up and confirmation email sent." });
        } else {
            return res.status(400).json({ success: false, message: "Order cannot be marked as picked up." });
        }
    } catch (error) {
        console.error("Error handling pickup order:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const markAsReadyForPickup = async (req, res) => {
    const { id } = req.params;
    try {
        // Find the order by ID
        const order = await Order.findById(id).populate('user', 'firstname middlename lastname email');
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }
        if ( order.status === "For Pickup") {
            // Update the order status to Ready for Pickup
            order.status = "Ready For Pickup";
            await order.save();
            const fullName = `${order.user.firstname} ${order.user.middlename} ${order.user.lastname}`;
            // Send ready for pickup email
            // Here you would send the email using your preferred email service
            const emailContent = `<!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Order Ready for Pickup Confirmation</title>
                <style>
                    body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
                    .container { max-width: 600px; margin: 20px auto; background-color: #ffffff; padding: 20px; border-radius: 8px; }
                    .header { text-align: center; padding-bottom: 20px; }
                    .header h1 { color: #333333; }
                    .content { line-height: 1.6; color: #555555; }
                    .footer { text-align: center; padding-top: 20px; font-size: 12px; color: #999999; }
                    </style>
                    </head>
                    <body>
                    <div class="container">
                        <div class="header">
                            <h1>Your Order is Ready for Pickup!</h1>
                            </div>
                            <div class="content">
                                <p>Dear ${fullName},</p>
                                <p>We are excited to inform you that your order with Order ID: <strong>${order._id}</strong> is now ready for pickup at our store.</p>
                                <p>Please visit our store at your earliest convenience to collect your order.</p>
                                <p>Our store address is <strong>Unit 12 Millennium Commercial Center Emilio Aguinaldo Highway Palico 3, Imus, Philippines.</strong></p>
                                <p>If you have any questions or need further assistance, please do not hesitate to contact our support team.</p>
                                <p>Best regards,<br/>DRINKALL Team</p>
                                </div>
                                <div class="footer">
                                    <p>&copy; ${new Date().getFullYear()} DRINKALL. All rights reserved.</p>
                                    </div>
                                    </div>
                                    </body>
                                    </html>`;
            await transporter.sendMail({
                from: "DRINKALL - Order Ready for Pickup <no-reply@drinkall.vercel.app>",
                to: order.user.email,
                subject: 'Your Order is Ready for Pickup!',
                html: emailContent
            });
            return res.status(200).json({ success: true, message: "Order marked as ready for pickup and confirmation email sent." });
        } else {
            return res.status(400).json({ success: false, message: "Order cannot be marked as ready for pickup." });
        }
    } catch (error) {
        console.error("Error handling ready for pickup order:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const shipOrder = async (req, res) => {
    const { id } = req.params;
    const { slug, trackingNumber } = req.body;

    try {
        // Find the order by ID
        const order = await Order.findById(id).populate('user', 'firstname middlename lastname email');
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }
        if ( order.status === "Processing" || order.status === "Paid") {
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
      const fullName = `${order.user.firstname} ${order.user.middlename} ${order.user.lastname}`;
      // Send shipment email
      const emailContent = generateShipmentShippingEmailTemplate(fullName, order._id, order.shippingTrackingNumber, order.slug, order.user.email);
      // Here you would send the email using your preferred email service
      await transporter.sendMail({
        from: "DRINKALL - Order Shipped Notification <no-reply@drinkall.vercel.app>",
        to: order.user.email,
        subject: 'Your Order Has Been Shipped!',
        html: emailContent
      });
      return res.status(200).json({ success: true, message: "Order shipped successfully", trackingData });
    } else if( order.status === "Pending"){
      return res.status(400).json({ success: false, message: "Order is still pending payment." });
    }
    else {
      return res.status(400).json({ success: false, message: "Order is already shipped." });
    }
        
    } catch (error) {
        console.error("Error shipping order:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const getAllOrders = async (req, res) => {
    try {
    const orders = await Order.find()
      .populate('user', 'firstname middlename lastname email contact address age idcard idVerified')
      .populate('items.productId', 'name price measurement image meta.category');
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
      .populate('user', 'firstname middlename lastname email contact address age idcard idVerified')
      .populate('items.productId', 'name price measurement image meta.category');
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
        const order = await Order.updateMany(
            { 'items.productId': id, 'status': 'Pending' },
            { $pull: { items: { productId: id } } }
        );
        const user = await User.updateMany(
            { 'cart.item': id },
            { $pull: { cart: { item: id } } }
        );
        // Remove from collections
        await Collection.updateMany(
            { items: id },
            { $pull: { items: id } }
        );
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }
        res.status(200).json({ success: true, message: "Product deleted successfully. orders affected: " + order.nModified + ", users affected: " + user.nModified });
    } catch (error) {
        console.error("Error deleting product:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}


export const reEvaluateOrders = async (req, res) => {
  try {
    // Only process orders that are still pending
    const orders = await Order.find({ status: 'Pending' });
    for (const order of orders) {
      // Check each item in the order
      for (const item of order.items) {
        const product = await Product.findById(item.productId);
        if (!product) {
          await Order.updateMany(
            { 'items.productId': item.productId, status: 'Pending' },
            { $pull: { items: { productId: item.productId } } }
          );
          continue; // Skip to next item
        }
      }
      if (order.status === 'Pending') {
        order.totalAmount = order.items.reduce((total, item) => total + (item.price * item.quantity), 0) + order.shippingFee;
      }
      await order.save();

    }
    
    res.status(200).json({ success: true, message: 'Orders re-evaluated successfully' });
  } catch (error) {
    console.error('Error re-evaluating orders:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};


export const updateProduct = async (req, res) => {
  // able to update name, description, meta (category, subcategory, collection, tags), price, image(delete old image and upload new one), measurement, origin and stock
  const { id } = req.params;
  const { name, description, price, measurement, origin, stock, image, isFeatured } = req.body || {};
  const incomingMeta = req.body?.meta || {};
  const flatCategory = req.body?.category;
  const flatSubcategory = req.body?.subcategory;
  const flatCollection = req.body?.collection;
  const flatTags = req.body?.tags;
  try {
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    // Store old collection for later
    const oldCollectionId = product.meta.collection;
    // Update fields if provided
    if (typeof name === 'string' && name.length) product.name = name;
    if (typeof description === 'string' && description.length) product.description = description;
    // Merge meta from either nested meta or flat fields
    product.meta = {
      ...(product.meta || {}),
      ...(typeof incomingMeta === 'object' ? incomingMeta : {}),
    };
    if (typeof flatCategory === 'string' && flatCategory.length) product.meta.category = flatCategory;
    if (typeof flatSubcategory === 'string' && flatSubcategory.length) product.meta.subcategory = flatSubcategory;
    if (typeof flatCollection === 'string') {
      if (flatCollection.length) {
        product.meta.collection = new mongoose.Types.ObjectId(flatCollection);
      } else {
        product.meta.collection = null;
      }
    }
    if (Array.isArray(flatTags)) product.meta.tags = flatTags;

    // Handle collection if it's a string in meta
    if (typeof product.meta.collection === 'string') {
      if (product.meta.collection.length) {
        product.meta.collection = new mongoose.Types.ObjectId(product.meta.collection);
      } else {
        product.meta.collection = null;
      }
    }

    if (price || price === 0) product.price = price;

    if (measurement) {
      let m = measurement;
      if (typeof m === 'string') {
        const match = m.trim().match(/^(\d+(?:\.\d+)?)\s*([a-zA-Z\s]+)$/);
        if (match) m = { num: Number(match[1]), unit: match[2].trim() };
      }
      if (m && typeof m === 'object' && typeof m.num === 'number' && m.unit) {
        product.measurement = m;
      } else {
        return res.status(400).json({ success: false, message: 'measurement must be an object { num:number, unit:string }' });
      }
    }

    if (origin) product.origin = origin;
    if (stock || stock === 0) product.stock = stock;
    if (typeof isFeatured === 'boolean') product.isFeatured = isFeatured;

    if (image) {
      const isDataUrl = String(image).startsWith('data:image/');
      const isCloudinaryUrl = /^https?:\/\/res\.cloudinary\.com\//i.test(String(image));
      if (isDataUrl) {
        // Delete previous asset and upload new one
        try {
          const imageUrl = product.image || '';
          if (imageUrl && /^https?:\/\/res\.cloudinary\.com\//i.test(imageUrl)) {
            const publicId = imageUrl
              .replace(/^https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//i, '')
              .split('/')
              .filter(Boolean)
              .slice(-2)
              .join('/')
              .split('.')[0];
            if (publicId) {
              await cloudinary.uploader.destroy(publicId).catch(() => {});
            }
          }
        } catch {}
        const uploadResult = await cloudinary.uploader.upload(image, { folder: 'drinkall_products' });
        product.image = uploadResult.secure_url;
      } else if (isCloudinaryUrl) {
        // Already transformed URL from Cloudinary; just set it
        product.image = String(image);
      } else {
        return res.status(400).json({ success: false, message: 'Invalid image format' });
      }
    }
    await product.save();

    // Manage collection items
    if (oldCollectionId && (!product.meta.collection || !oldCollectionId.equals(product.meta.collection))) {
      // Remove from old collection
      await Collection.findByIdAndUpdate(oldCollectionId, { $pull: { items: product._id } });
    }
    if (product.meta.collection && (!oldCollectionId || !oldCollectionId.equals(product.meta.collection))) {
      // Add to new collection
      await Collection.findByIdAndUpdate(product.meta.collection, { $addToSet: { items: product._id } });
    }

    res.status(200).json({ success: true, message: "Product updated successfully", product });
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
}

export const setProductFeatured = async (req, res) => {
  try {
    const { id } = req.params;
    const { featured, featuredRank } = req.body;
    if (typeof featured !== 'boolean') return res.status(400).json({ success: false, message: 'featured must be boolean' });
    const update = { isFeatured: featured };
    if (typeof featuredRank === 'number') update.featuredRank = featuredRank;
    if (!featured) update.featuredRank = null;
    const product = await Product.findByIdAndUpdate(id, update, { new: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    return res.status(200).json({ success: true, product });
  } catch (err) {
    console.error('setProductFeatured error', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getFeaturedProducts = async (_req, res) => {
  try {
    const products = await Product.find({ isFeatured: true }).sort({ featuredRank: 1, updatedAt: -1 }).limit(20);
    return res.status(200).json({ success: true, products });
  } catch (err) {
    console.error('getFeaturedProducts error', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// --- Sections (dynamic landing builder) ---
import Section from '../models/siteconfig.model.js';

// Helper: map a section subdocument/object to a flat, whitelisted response shape
const mapSectionOut = (s) => {
  const obj = (s && typeof s.toObject === 'function') ? s.toObject() : (s || {});
  const mapComponent = (c) => {
    const cc = (c && typeof c.toObject === 'function') ? c.toObject() : (c || {});
    return {
      id: String(cc.componentId || cc.id || ''),
      type: cc.type,
      properties: Array.isArray(cc.properties) ? cc.properties.map(p => ({
        name: p.name,
        type: p.type,
        label: p.label,
        defaultValue: p.defaultValue,
        options: Array.isArray(p.options) ? p.options : undefined,
        min: typeof p.min === 'number' ? p.min : undefined,
        max: typeof p.max === 'number' ? p.max : undefined,
        step: typeof p.step === 'number' ? p.step : undefined
      })) : [],
      props: (cc.props && typeof cc.props === 'object') ? cc.props : {},
      layout: {
        posMode: ['normal','absolute'].includes(cc?.layout?.posMode) ? cc.layout.posMode : 'normal',
        x: typeof cc?.layout?.x === 'number' ? cc.layout.x : 0,
        y: typeof cc?.layout?.y === 'number' ? cc.layout.y : 0,
        align: ['left','center','right'].includes(cc?.layout?.align) ? cc.layout.align : 'left',
        width: typeof cc?.layout?.width === 'number' ? cc.layout.width : 0,
        height: typeof cc?.layout?.height === 'number' ? cc.layout.height : 0,
        zIndex: typeof cc?.layout?.zIndex === 'number' ? cc.layout.zIndex : 0,
  widthUnit: ['%','px','auto'].includes(cc?.layout?.widthUnit) ? cc.layout.widthUnit : '%',
  heightUnit: ['px','%','auto'].includes(cc?.layout?.heightUnit) ? cc.layout.heightUnit : 'px',
      },
      animation: (cc.animation && typeof cc.animation === 'object') ? {
        name: String(cc.animation.name || ''),
        duration: typeof cc.animation.duration === 'number' ? cc.animation.duration : 0.6,
        delay: typeof cc.animation.delay === 'number' ? cc.animation.delay : 0,
        iteration: (typeof cc.animation.iteration === 'number' || String(cc.animation.iteration).toLowerCase() === 'infinite')
          ? cc.animation.iteration : 1,
        trigger: ['none','immediate','on-scroll-into-view','once-on-visible','hover'].includes(cc.animation.trigger) ? cc.animation.trigger : 'immediate',
        threshold: typeof cc.animation.threshold === 'number' ? cc.animation.threshold : 0.2,
        once: typeof cc.animation.once === 'boolean' ? cc.animation.once : true,
        hoverReset: typeof cc.animation.hoverReset === 'boolean' ? cc.animation.hoverReset : false,
      } : { name: '', duration: 0.6, delay: 0, iteration: 1, trigger: 'immediate', threshold: 0.2, once: true, hoverReset: false },
      locked: typeof cc.locked === 'boolean' ? cc.locked : false,
      children: Array.isArray(cc.children) ? cc.children.map(mapComponent) : [],
    };
  };
  const components = Array.isArray(obj.components) ? obj.components.map(mapComponent) : [];
  return {
    id: String(obj.sectionId || obj.id || ''),
    name: typeof obj.name === 'string' ? obj.name : '',
    // New dynamic fields
    background: (obj.background && typeof obj.background === 'object') ? obj.background : {
      mode: obj.bgMode || 'color',
      color: obj.bgColor || '#f5f5f5',
      image: (typeof obj.bgImage === 'string' ? obj.bgImage : (obj.bgImage ?? null)),
    },
    style: (obj.style && typeof obj.style === 'object') ? obj.style : undefined,
    margin: (obj.margin && typeof obj.margin === 'object') ? obj.margin : undefined,
    boxShadow: (obj.boxShadow && typeof obj.boxShadow === 'object') ? obj.boxShadow : undefined,
    backdrop: (obj.backdrop && typeof obj.backdrop === 'object') ? obj.backdrop : undefined,
    layout: (obj.layout && typeof obj.layout === 'object') ? {
      type: ['flex', 'grid', 'absolute'].includes(obj.layout.type) ? obj.layout.type : 'flex',
      direction: ['horizontal', 'vertical'].includes(obj.layout.direction) ? obj.layout.direction : 'vertical',
      justifyContent: ['start', 'center', 'end', 'space-between', 'space-around', 'space-evenly'].includes(obj.layout.justifyContent) 
          ? obj.layout.justifyContent : 'start',
      alignItems: ['start', 'center', 'end', 'stretch'].includes(obj.layout.alignItems) 
          ? obj.layout.alignItems : 'start',
      gap: typeof obj.layout.gap === 'number' ? obj.layout.gap : 16,
      padding: {
        top: typeof obj.layout.padding?.top === 'number' ? obj.layout.padding.top : 0,
        right: typeof obj.layout.padding?.right === 'number' ? obj.layout.padding.right : 0,
        bottom: typeof obj.layout.padding?.bottom === 'number' ? obj.layout.padding.bottom : 0,
        left: typeof obj.layout.padding?.left === 'number' ? obj.layout.padding.left : 0
      },
      gridColumns: typeof obj.layout.gridColumns === 'number' ? Math.min(12, Math.max(1, obj.layout.gridColumns)) : 3,
      gridRows: typeof obj.layout.gridRows === 'number' ? Math.min(12, Math.max(1, obj.layout.gridRows)) : 1,
      containerWidth: ['full', 'contained', 'narrow'].includes(obj.layout.containerWidth) 
          ? obj.layout.containerWidth : 'contained',
      verticalAlignment: ['top', 'center', 'bottom'].includes(obj.layout.verticalAlignment) 
          ? obj.layout.verticalAlignment : 'top',
      horizontalAlignment: ['left', 'center', 'right'].includes(obj.layout.horizontalAlignment) 
          ? obj.layout.horizontalAlignment : 'left'
    } : {
      type: 'flex',
      direction: 'vertical',
      justifyContent: 'start',
      alignItems: 'start',
      gap: 16,
      padding: { top: 0, right: 0, bottom: 0, left: 0 },
      gridColumns: 3,
      gridRows: 1,
      containerWidth: 'contained',
      verticalAlignment: 'top',
      horizontalAlignment: 'left'
    },
    height: (typeof obj.height === 'number') ? obj.height : (typeof obj.sectionHeight === 'number' ? obj.sectionHeight : 720),
    animation: (obj.animation && typeof obj.animation === 'object') ? {
      name: String(obj.animation.name || ''),
      duration: typeof obj.animation.duration === 'number' ? obj.animation.duration : 0.6,
      delay: typeof obj.animation.delay === 'number' ? obj.animation.delay : 0,
      iteration: (typeof obj.animation.iteration === 'number' || String(obj.animation.iteration).toLowerCase() === 'infinite')
        ? obj.animation.iteration : 1,
      trigger: ['none','immediate','on-scroll-into-view','once-on-visible','hover'].includes(obj.animation.trigger) ? obj.animation.trigger : 'immediate',
      threshold: typeof obj.animation.threshold === 'number' ? obj.animation.threshold : 0.2,
      once: typeof obj.animation.once === 'boolean' ? obj.animation.once : true,
      hoverReset: typeof obj.animation.hoverReset === 'boolean' ? obj.animation.hoverReset : false,
    } : {
      name: '', duration: 0.6, delay: 0, iteration: 1, trigger: 'immediate', threshold: 0.2, once: true, hoverReset: false
    },
    components,
  };
};

export const getSiteConfig = async (_req, res) => {
  try {
    const sections = await Section.find().sort({ order: 1, updatedAt: -1 });
    return res.status(200).json({ success: true, config: { sections: sections.map(mapSectionOut) } });
  } catch (err) {
    console.error('getSiteConfig error', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const updateSiteConfig = async (req, res) => {
  try {
    const { sections, deleteSectionIds, sectionsOrder } = req.body || {};
    // Upsert provided sections
    if (Array.isArray(sections)) {
      for (let i = 0; i < sections.length; i++) {
        const s = sections[i];
        if (!s || typeof s !== 'object') continue;
        const sectionId = String(s.id || s.sectionId || `sec_${i}`);
        const bg = (s.background && typeof s.background === 'object') ? s.background : {
          mode: ['color','image'].includes(s?.bgMode) ? s.bgMode : 'color',
          color: typeof s?.bgColor === 'string' ? s.bgColor : '#f5f5f5',
          image: (typeof s?.bgImage === 'string' || s?.bgImage === null) ? s.bgImage : null,
        };
        const doc = {
          sectionId,
          name: typeof s.name === 'string' ? s.name : (typeof s.title === 'string' ? s.title : ''),
          background: {
            mode: bg.mode || 'color',
            color: typeof bg.color === 'string' ? bg.color : '#f5f5f5',
            image: (typeof bg.image === 'string' || bg.image === null) ? bg.image : null,
          },
          style: (s.style && typeof s.style === 'object') ? s.style : {},
          margin: (s.margin && typeof s.margin === 'object') ? {
            top: typeof s.margin.top === 'number' ? s.margin.top : 0,
            right: typeof s.margin.right === 'number' ? s.margin.right : 0,
            bottom: typeof s.margin.bottom === 'number' ? s.margin.bottom : 0,
            left: typeof s.margin.left === 'number' ? s.margin.left : 0,
          } : { top: 0, right: 0, bottom: 0, left: 0 },
          boxShadow: (s.boxShadow && typeof s.boxShadow === 'object') ? {
            x: typeof s.boxShadow.x === 'number' ? s.boxShadow.x : 0,
            y: typeof s.boxShadow.y === 'number' ? s.boxShadow.y : 0,
            blur: typeof s.boxShadow.blur === 'number' ? s.boxShadow.blur : 0,
            spread: typeof s.boxShadow.spread === 'number' ? s.boxShadow.spread : 0,
            color: typeof s.boxShadow.color === 'string' ? s.boxShadow.color : 'rgba(0,0,0,0.2)'
          } : { x: 0, y: 0, blur: 0, spread: 0, color: 'rgba(0,0,0,0.2)' },
          backdrop: (s.backdrop && typeof s.backdrop === 'object') ? {
            enabled: !!s.backdrop.enabled,
            blur: typeof s.backdrop.blur === 'number' ? s.backdrop.blur : 0,
            brightness: typeof s.backdrop.brightness === 'number' ? s.backdrop.brightness : 100,
            contrast: typeof s.backdrop.contrast === 'number' ? s.backdrop.contrast : 100,
            saturate: typeof s.backdrop.saturate === 'number' ? s.backdrop.saturate : 100,
          } : { enabled: false, blur: 0, brightness: 100, contrast: 100, saturate: 100 },
          layout: (s.layout && typeof s.layout === 'object') ? {
            type: ['flex', 'grid', 'absolute'].includes(s.layout.type) ? s.layout.type : 'flex',
            direction: ['horizontal', 'vertical'].includes(s.layout.direction) ? s.layout.direction : 'vertical',
            justifyContent: ['start', 'center', 'end', 'space-between', 'space-around', 'space-evenly'].includes(s.layout.justifyContent) 
                ? s.layout.justifyContent : 'start',
            alignItems: ['start', 'center', 'end', 'stretch'].includes(s.layout.alignItems) 
                ? s.layout.alignItems : 'start',
            gap: typeof s.layout.gap === 'number' ? s.layout.gap : 16,
            padding: {
              top: typeof s.layout.padding?.top === 'number' ? s.layout.padding.top : 0,
              right: typeof s.layout.padding?.right === 'number' ? s.layout.padding.right : 0,
              bottom: typeof s.layout.padding?.bottom === 'number' ? s.layout.padding.bottom : 0,
              left: typeof s.layout.padding?.left === 'number' ? s.layout.padding.left : 0
            },
            gridColumns: typeof s.layout.gridColumns === 'number' ? Math.min(12, Math.max(1, s.layout.gridColumns)) : 3,
            gridRows: typeof s.layout.gridRows === 'number' ? Math.min(12, Math.max(1, s.layout.gridRows)) : 1,
            containerWidth: ['full', 'contained', 'narrow'].includes(s.layout.containerWidth) 
                ? s.layout.containerWidth : 'contained',
            verticalAlignment: ['top', 'center', 'bottom'].includes(s.layout.verticalAlignment) 
                ? s.layout.verticalAlignment : 'top',
            horizontalAlignment: ['left', 'center', 'right'].includes(s.layout.horizontalAlignment) 
                ? s.layout.horizontalAlignment : 'left'
          } : {
            type: 'flex',
            direction: 'vertical',
            justifyContent: 'start',
            alignItems: 'start',
            gap: 16,
            padding: { top: 0, right: 0, bottom: 0, left: 0 },
            gridColumns: 3,
            gridRows: 1,
            containerWidth: 'contained',
            verticalAlignment: 'top',
            horizontalAlignment: 'left'
          },
          height: (typeof s.height === 'number') ? s.height : (typeof s.sectionHeight === 'number' ? s.sectionHeight : 720),
          animation: (s.animation && typeof s.animation === 'object') ? {
            name: String(s.animation.name || ''),
            duration: typeof s.animation.duration === 'number' ? s.animation.duration : 0.6,
            delay: typeof s.animation.delay === 'number' ? s.animation.delay : 0,
            iteration: (typeof s.animation.iteration === 'number' || String(s.animation.iteration).toLowerCase() === 'infinite')
              ? s.animation.iteration : 1,
            trigger: ['none','immediate','on-scroll-into-view','once-on-visible','hover'].includes(s.animation.trigger) ? s.animation.trigger : 'immediate',
            threshold: typeof s.animation.threshold === 'number' ? s.animation.threshold : 0.2,
            once: typeof s.animation.once === 'boolean' ? s.animation.once : true,
            hoverReset: typeof s.animation.hoverReset === 'boolean' ? s.animation.hoverReset : false,
          } : undefined,
          components: Array.isArray(s.components) ? (function mapIn(list, parentIdx = 0) {
            return list.map((c, cidx) => ({
              componentId: String(c?.componentId || c?.id || `cmp_${sectionId}_${parentIdx}_${cidx}`),
              type: String(c?.type || 'text'),
              properties: Array.isArray(c?.properties) ? c.properties.map(p => ({
                name: p.name,
                type: p.type,
                label: p.label,
                defaultValue: p.defaultValue,
                options: Array.isArray(p.options) ? p.options : undefined,
                min: typeof p.min === 'number' ? p.min : undefined,
                max: typeof p.max === 'number' ? p.max : undefined,
                step: typeof p.step === 'number' ? p.step : undefined
              })) : [],
              props: (c?.props && typeof c.props === 'object') ? c.props : {},
              layout: {
                posMode: ['normal','absolute'].includes(c?.layout?.posMode) ? c.layout.posMode : 'normal',
                x: typeof c?.layout?.x === 'number' ? c.layout.x : 0,
                y: typeof c?.layout?.y === 'number' ? c.layout.y : 0,
                align: ['left','center','right'].includes(c?.layout?.align) ? c.layout.align : 'left',
                width: typeof c?.layout?.width === 'number' ? c.layout.width : 0,
                height: typeof c?.layout?.height === 'number' ? c.layout.height : 0,
                zIndex: typeof c?.layout?.zIndex === 'number' ? c.layout.zIndex : 0,
                widthUnit: ['%','px','auto'].includes(c?.layout?.widthUnit) ? c.layout.widthUnit : '%',
                heightUnit: ['px','%','auto'].includes(c?.layout?.heightUnit) ? c.layout.heightUnit : 'px',
              },
              animation: (c?.animation && typeof c.animation === 'object') ? {
                name: String(c.animation.name || ''),
                duration: typeof c.animation.duration === 'number' ? c.animation.duration : 0.6,
                delay: typeof c.animation.delay === 'number' ? c.animation.delay : 0,
                iteration: (typeof c.animation.iteration === 'number' || String(c.animation.iteration).toLowerCase() === 'infinite')
                  ? c.animation.iteration : 1,
                trigger: ['none','immediate','on-scroll-into-view','once-on-visible','hover'].includes(c.animation.trigger) ? c.animation.trigger : 'immediate',
                threshold: typeof c.animation.threshold === 'number' ? c.animation.threshold : 0.2,
                once: typeof c.animation.once === 'boolean' ? c.animation.once : true,
                hoverReset: typeof c.animation.hoverReset === 'boolean' ? c.animation.hoverReset : false,
              } : { name: '', duration: 0.6, delay: 0, iteration: 1, trigger: 'immediate', threshold: 0.2, once: true, hoverReset: false },
              locked: typeof c?.locked === 'boolean' ? c.locked : false,
              children: Array.isArray(c?.children) ? mapIn(c.children, cidx) : [],
            }));
          })(s.components) : [],
        };
        await Section.findOneAndUpdate({ sectionId }, { $set: doc }, { upsert: true, new: true });
      }
    }
    // Delete specified sections
    if (Array.isArray(deleteSectionIds) && deleteSectionIds.length) {
      const ids = deleteSectionIds.map(String);
      await Section.deleteMany({ sectionId: { $in: ids } });
    }
    // Reorder sections by updating 'order'
    if (Array.isArray(sectionsOrder) && sectionsOrder.length) {
      const ids = sectionsOrder.map(String);
      for (let i = 0; i < ids.length; i++) {
        await Section.findOneAndUpdate({ sectionId: ids[i] }, { $set: { order: i } });
      }
    }
    const list = await Section.find().sort({ order: 1, updatedAt: -1 });
    return res.status(200).json({ success: true, config: { sections: list.map(mapSectionOut) } });
  } catch (err) {
    console.error('updateSiteConfig error', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getAllProductsAdmin = async (_req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, products });
  } catch (err) {
    console.error('getAllProductsAdmin error', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const setFeaturedOrder = async (req, res) => {
  try {
    const { order } = req.body; // array of productIds in desired order
    if (!Array.isArray(order)) return res.status(400).json({ success: false, message: 'order must be an array of product IDs' });
    // Clear ranks for all featured first to avoid duplicates
    await Product.updateMany({ isFeatured: true }, { $set: { featuredRank: null } });
    // Apply new ranks
    const bulk = order.map((id, idx) => ({ updateOne: { filter: { _id: id }, update: { $set: { isFeatured: true, featuredRank: idx } } } }));
    if (bulk.length) await Product.bulkWrite(bulk);
    const products = await Product.find({ isFeatured: true }).sort({ featuredRank: 1, updatedAt: -1 });
    return res.status(200).json({ success: true, products });
  } catch (err) {
    console.error('setFeaturedOrder error', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// Remove background via Cloudinary transformation and return a preview URL (does not overwrite original)
export const removeBackground = async (req, res) => {
  try {
    const { image, fineEdges } = req.body || {};
    if (!image) {
      return res.status(400).json({ success: false, message: 'Image is required' });
    }
    const isDataUrl = String(image).startsWith('data:image/');
    const isCloudinaryUrl = /^https?:\/\/res\.cloudinary\.com\//i.test(String(image));

    let publicUrl = '';
    if (isDataUrl) {
      // Upload to a temp folder for preview
      const upload = await cloudinary.uploader.upload(String(image), { folder: 'drinkall_products/tmp' });
      publicUrl = upload.secure_url;
    } else if (isCloudinaryUrl) {
      publicUrl = String(image);
    } else {
      return res.status(400).json({ success: false, message: 'Provide a base64 data URL or a Cloudinary URL' });
    }

    // Build transformed URL with e_background_removal
    // We can insert the transformation segment after '/image/upload/'
    const transform = (fineEdges ? 'e_background_removal:fineedges_y' : 'e_background_removal') + ',f_auto';
    const idx = publicUrl.indexOf('/image/upload/');
    if (idx === -1) {
      return res.status(400).json({ success: false, message: 'Unsupported Cloudinary URL format' });
    }
    const transformedUrl = publicUrl.replace('/image/upload/', `/image/upload/${transform}/`);

    // Optionally, we could perform an eager transformation to avoid 423 on first view.
    // For simplicity we just return the transformed URL; client can handle 423 with retry.
    return res.status(200).json({ success: true, url: transformedUrl });
  } catch (error) {
    console.error('removeBackground error', error);
    const status = (error && (error.http_code || error.status)) || 500;
    return res.status(status).json({ success: false, message: error.message || 'Failed to remove background' });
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
        if(order.status === "Pending" || order.status === "Paid") {
            order.status = "Processing";
            await order.save();
            return res.status(200).json({ success: true, message: "Order marked as Processing" });
        }
        return res.status(400).json({ success: false, message: "Order is already processing or shipped." });
    } catch (error) {
        console.error("Error updating order status:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}


export const stripeSalesStatistics = async (req, res) => {
  try {
    
    const { startDate, endDate } = req.query;

    const startUnix = Math.floor(new Date(startDate).getTime() / 1000);
    const endUnix = Math.floor(new Date(endDate).getTime() / 1000);

    const paymentIntents = await stripe.paymentIntents.list({
      limit: 100,
      created: { gte: startUnix, lte: endUnix },
      expand: ["data.latest_charge"],
    });

    let totalAmount = 0;
    const dailySales = {};
    const transactions = [];

    for (const p of paymentIntents.data) {
        const order = await Order.findById(p.metadata?.orderId).select('shippingFee');
        if (!order) {
          continue; // skip if order not found
        }
      const charge = p.latest_charge || null;

      const amountReceived = (p.amount_received || 0) / 100;
      const refundedAmount = charge?.amount_refunded
        ? charge.amount_refunded / 100
        : 0;
      let netAmount = Math.max(amountReceived - refundedAmount, 0);

      const refunded = refundedAmount > 0;
      const date = new Date(p.created * 1000).toISOString().split("T")[0];

      // Customer email/name
      let customerEmail = "Guest";
      if (p.customer) {
        try {
          const customer = await stripe.customers.retrieve(p.customer);
          customerEmail = customer.email || customer.name || "Guest";
        } catch {
          customerEmail = "Guest";
        }
      } else if (charge?.billing_details?.email) {
        customerEmail = charge.billing_details.email;
      } else if (charge?.billing_details?.name) {
        customerEmail = charge.billing_details.name;
      }

      // Description
      const description =
        p.description ||
        charge?.description ||
        p.metadata?.description ||
        "No description";

        
        netAmount -= (order.shippingFee || 0);
        if (netAmount < 0) {
          netAmount = 0;
        }
        
      
      // Always include transaction for display
      transactions.push({
        id: p.id,
        amount: amountReceived,
        refundedAmount,
        netAmount: netAmount,
        currency: p.currency,
        shippingFee: order.shippingFee || 0,
        description,
        customer: customerEmail,
        paymentMethod: charge?.payment_method_details?.type || "unknown",
        status: refunded
          ? refundedAmount === amountReceived
            ? "refunded"
            : "partially_refunded"
          : p.status,
        createdAt: new Date(p.created * 1000),
        metadata: p.metadata,
        receiptUrl: charge?.receipt_url,
      });

      // For chart + totals → use net amount
      if (p.status === "succeeded" && amountReceived > 0) {
        totalAmount += netAmount;
        dailySales[date] = (dailySales[date] || 0) + netAmount;
        if (totalAmount < 0) {
          totalAmount = 0;
        }
        if (dailySales[date] < 0) {
          dailySales[date] = 0;
        }
      }
    }

    const chartData = Object.entries(dailySales).map(([date, amount]) => ({
      date,
      amount,
    }));

    // Count only non-pending intents
    const totalOrders = transactions.filter(
      (t) =>
        t.status === "succeeded" ||
        t.status === "partially_refunded"
    ).length;

    res.status(200).json({
      success: true,
      totalSales: totalAmount,
      totalOrders,
      chartData,
      transactions,
    });
  } catch (error) {
    console.error("Error fetching detailed sales statistics:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Upload landing background image to Cloudinary and return URL (does not persist config)
export const uploadLandingBg = async (req, res) => {
  try {
    const { image } = req.body || {};
    if (!image || typeof image !== 'string' || !image.startsWith('data:image/')) {
      return res.status(400).json({ success: false, message: 'Provide a base64 image data URL' });
    }
    const result = await cloudinary.uploader.upload(image, { folder: 'drinkall_site/landing_bg' });
    return res.status(200).json({ success: true, url: result.secure_url });
  } catch (err) {
    console.error('uploadLandingBg error', err);
    return res.status(500).json({ success: false, message: 'Failed to upload image' });
  }
};

export const verifyUserID = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId).select('_id email idVerified');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    user.idVerified = true;
    // clear any previous rejection marks
    user.idRejected = false;
    user.idRejectedReason = '';
    user.idRejectedAt = undefined;
    await user.save();

    // Create audit log
    try {
      await AdminAudit.create({ adminId: req.user?._id || null, userId: user._id, action: 'verify_user_id', payload: { userEmail: user.email } });
    } catch (e) {
      console.warn('Failed to write audit entry for verifyUserID', e?.message || e);
    }

    // Send notification email to user
    try {
      await transporter.sendMail({
        from: "DRINKALL - Account Verification <no-reply@drinkall.vercel.app>",
        to: user.email,
        subject: 'Your ID has been verified ✅',
        html: `<p>Hi —</p><p>Your uploaded ID has been reviewed and verified by our team. You can now proceed with purchases requiring ID verification.</p><p>— DrinkALL</p>`
      });
    } catch (e) {
      console.warn('Failed to send id verification email', e?.message || e);
    }

    return res.status(200).json({ success: true, user });
  }
  catch (err) {
    console.error('verifyUserID error', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * Restock product by adding quantity, record the restock history entry
 * POST /api/admin/product/:id/restock
 * body: { quantity: number, source?: string, note?: string, metadata?: object }
 */
export const restockProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, source, note, metadata } = req.body || {};
    if (typeof quantity !== 'number' || Number.isNaN(quantity) || quantity === 0) {
      return res.status(400).json({ success: false, message: 'quantity must be a non-zero number' });
    }
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const prev = typeof product.stock === 'number' ? product.stock : 0;
    const newStock = prev + Number(quantity);
    if (newStock < 0) return res.status(400).json({ success: false, message: 'Resulting stock cannot be negative' });

    product.stock = newStock;
    await product.save();

    const entry = new RestockHistory({
      productId: product._id,
      adminId: req.user ? req.user._id : null,
      quantity: Number(quantity),
      previousStock: prev,
      newStock: newStock,
      source: source || null,
      note: note || '',
      metadata: (metadata && typeof metadata === 'object') ? metadata : undefined,
    });
    await entry.save();

    return res.status(200).json({ success: true, message: 'Product restocked', product, restock: entry });
  } catch (err) {
    console.error('restockProduct error', err);
    return res.status(500).json({ success: false, message: 'Internal server error', error: (err && err.message) || String(err) });
  }
};

/**
 * GET /api/admin/product/:id/restock-history
 * Query: page, limit
 */
export const getProductRestockHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10));
    const limit = Math.min(200, Math.max(1, parseInt(String(req.query.limit || '20'), 10)));

    const filter = { productId: id };
    const total = await RestockHistory.countDocuments(filter);
    const items = await RestockHistory.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('adminId', 'firstname lastname email')
      .lean();

    return res.status(200).json({ success: true, total, page, limit, items });
  } catch (err) {
    console.error('getProductRestockHistory error', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * GET /api/admin/restock-history
 * Global restock history listing with optional filters: productId, adminId
 */
export const getRestockHistory = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10));
    const limit = Math.min(200, Math.max(1, parseInt(String(req.query.limit || '20'), 10)));
    const filter = {};
    if (req.query.productId) filter.productId = req.query.productId;
    if (req.query.adminId) filter.adminId = req.query.adminId;

    const total = await RestockHistory.countDocuments(filter);
    const items = await RestockHistory.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('productId', 'name price')
      .populate('adminId', 'firstname lastname email')
      .lean();

    return res.status(200).json({ success: true, total, page, limit, items });
  } catch (err) {
    console.error('getRestockHistory error', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

/**
 * GET /api/admin/users/id-verifications
 * List users who uploaded an ID card but are not yet verified
 * Query params: page, limit, q (search by name/email/contact)
 */
export const getUsersForVerification = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10));
    const limit = Math.min(200, Math.max(1, parseInt(String(req.query.limit || '20'), 10)));
    const q = (req.query.q || '').toString().trim();

    const filter = {idcard: { $exists: true, $ne: null }, $and: [{$or: [{ idVerified: { $ne: true } },{ idVerified: { $exists: false } }]},{$or: [{ idRejected: { $ne: true } },{ idRejected: { $exists: false } }]}]};
    if (q.length) {
      const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { email: re },
        { firstname: re },
        { lastname: re },
        { contact: re }
      ];
    }

    const total = await User.countDocuments(filter);
    const items = await User.find(filter)
      .select('firstname middlename lastname email contact idcard idVerified createdAt')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return res.status(200).json({ success: true, total, page, limit, items });
  } catch (err) {
    console.error('getUsersForVerification error', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const rejectUserID = async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason = '', clearId = false } = req.body || {};
    const user = await User.findById(userId).select('_id email firstname middlename lastname idcard idVerified idRejected');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.idVerified = false;
    user.idRejected = true;
    user.idRejectedReason = String(reason || '');
    user.idRejectedAt = new Date();
    if (clearId) user.idcard = null;
    await user.save();

    // audit
    try {
      await AdminAudit.create({ adminId: req.user?._id || null, userId: user._id, action: 'reject_user_id', reason: String(reason || ''), payload: { clearedId: !!clearId } });
    } catch (e) {
      console.warn('Failed to write audit entry for rejectUserID', e?.message || e);
    }

    // notify user
    try {
      const fullName = `${user.firstname || ''} ${user.middlename || ''} ${user.lastname || ''}`.trim();
      await transporter.sendMail({
        from: "DRINKALL - ID Verification <no-reply@drinkall.vercel.app>",
        to: user.email,
        subject: 'Your uploaded ID was not accepted',
        html: `<p>Hi ${fullName || ''},</p>
               <p>We reviewed your uploaded ID and were unable to verify it. ${reason ? `<strong>Reason:</strong> ${String(reason)}` : ''}</p>
               <p>Please upload a clearer copy of a government-issued ID (photo of full card) and try again. You can re-upload via your profile page.</p>
               <p>If you need help, reply to this email.</p>
               <p>— DrinkALL</p>`
      });
    } catch (e) {
      console.warn('Failed to send id rejection email', e?.message || e);
    }

    return res.status(200).json({ success: true, user });
  } catch (err) {
    console.error('rejectUserID error', err);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};