import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        minlength: 3,
        maxlength: 100,
        index: true
    },
    description: {
        type: String,
        required: true
    },
    meta: {
        category: {
            type: String,
            required: true,
            minlength: 3,
            maxlength: 50,
            index: true
        },
        subcategory: {
            type: String,
            minlength: 3,
            maxlength: 50,
            index: true
        },
        collection: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Collection',
            index: true,
            default: null
        },
        tags: [{ type: String }]
    },
    price: {
        type: Number,
        required: true,
        min: 0,
        max: 999999,
        default: 0
    },
    image: {
        type: String,
        required: true
    },
    stock: {
        type: Number,
        required: true,
        min: 0,
        max: 100000,
        default: 0
    },
    rating: {
        type: Number,
        min: 0,
        max: 5,
    },
    measurement: {
        num: {
            type: Number,
            required: true,
            min: 0
        },
        unit: {
            type: String,
            required: true,
            minlength: 1,
            maxlength: 10
        }
    },
    origin: {
        type: String,
        required: true,
        enum: ['local', 'imported']
    },
    isFeatured: {
        type: Boolean,
        default: false,
        index: true
    },
    featuredRank: {
        type: Number,
        min: 0,
        index: true,
        default: null
    },
    ratings: [{
        orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        rating: { 
            star: { type: Number, min: 0, max: 5, required: true },
            review: { type: String }
        },
        anonymous: { type: Boolean, default: false }
    }]
}, { timestamps: true });

// pre-save hook to calculate average rating
productSchema.pre('save', function (next) {
    if (this.ratings && this.ratings.length > 0) {
        const total = this.ratings.reduce((acc, curr) => acc + curr.rating.star, 0);
        this.rating = total / this.ratings.length;
    } else {
        this.rating = 0;
    }
    next();
});

export default mongoose.model("Product", productSchema);