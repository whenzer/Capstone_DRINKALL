import Order from '../models/order.model.js';
import User from '../models/user.model.js';
import Product from '../models/product.model.js';
import {AfterShip} from 'aftership';
import dotenv from 'dotenv';
import cloudinary from '../config/cloudinary.js';
import Stripe from 'stripe';
dotenv.config();

const afterShip = new AfterShip(process.env.AFTERSHIP_API_KEY);
const stripe = new Stripe(process.env.STRIPE_API_KEY);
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
        const order = await Order.updateMany(
            { 'items.productId': id },
            { $pull: { items: { productId: id } } }
        );
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }
        res.status(200).json({ success: true, message: "Product deleted successfully. orders affected: " + order.nModified });
    } catch (error) {
        console.error("Error deleting product:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}


export const reEvaluateOrders = async (req, res) => {
  try {
    // Only process orders that are still pending
    const orders = await Order.find();
    for (const order of orders) {
      let isUpdated = false;
      // Check each item in the order
      for (const item of order.items) {
        const product = await Product.findById(item.productId);
        if (!product) {
          await Order.updateMany(
            { 'items.productId': item.productId },
            { $pull: { items: { productId: item.productId } } }
          );
          isUpdated = true;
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