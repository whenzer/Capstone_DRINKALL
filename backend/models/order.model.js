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
    status: {
        type: String,
        enum: ['Pending', 'Processing', 'Paid', 'Payment Failed', 'Shipped','Out For Delivery', 'In Transit', 'Delivered', 'Cancelled', 'Refunded'],
        default: 'Pending'
    },
    slug: {
        type: String,
    },
    shippingAddress: {
        type: String,
        required: true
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
        enum: ['Card', 'Cash on Delivery'],
        default: 'Card'
    },
    paymentIntentId: {
        type: String,
    }
}, { timestamps: true });

// pre-save hook to calculate total amount
orderSchema.pre('save', function (next) {
    this.totalAmount = this.items.reduce((total, item) => total + (item.price * item.quantity), 0) + this.shippingFee;
    next();
});


export default mongoose.model('Order', orderSchema);