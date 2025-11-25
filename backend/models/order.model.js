import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    items: [
        {
            productId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product',
                required: true
            },
            quantity: {
                type: Number,
                required: true,
                min: 1
            },
            price: {
                type: Number,
                required: true,
                min: 0
            },
            rated: { type: Boolean, default: false }
        }
    ],
    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },
    totalWeight: {
        type: Number,
        required: true,
        min: 0
    },
    status: {
        type: String,
        enum: ['Pending', 'Processing', 'Paid', 'Payment Failed', 'Shipped','Out For Delivery', 'In Transit', 'Delivered', 'Cancelled', 'For Pickup', 'Ready For Pickup', 'Picked Up'],
        default: 'Pending'
    },
    slug: {
        type: String,
    },
    shippingAddress: {
        // Shipping address fields are optional to support pickup orders which don't use delivery addresses
        street: { type: String },
        city: { type: String },
        province: { type: String },
        region: { type: String, enum: ['Luzon', 'Visayas', 'Mindanao'] },
        zipcode: { type: String },
        country: { type: String, default: 'Philippines' },
        latitude: { type: Number },
        longitude: { type: Number }
    },
    shippingFee: {
        type: Number,
        required: true,
        min: 0
    },
    deliveryDate: {
        type: Date
    },
    shippingTrackingNumber: {
        type: String,
    },
    paymentMethod: {
        type: String,
        enum: ['Card', 'Cash on Delivery', 'Pick Up'],
        default: 'Card'
    },
    paymentIntentId: {
        type: String,
    },
    raffled: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

// calculate total only if the order is new
orderSchema.pre('save', function (next) {
    if (this.isNew) {
        this.totalAmount = this.items.reduce((total, item) => total + (item.price * item.quantity), 0) + this.shippingFee;
    }
    next();
});


export default mongoose.model('Order', orderSchema);