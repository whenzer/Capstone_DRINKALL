import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    picture: {
        filename:   { type: String, required: true },
        image:  { type: String, required: true }
    },
    rating: {
        type: Number,
        required: false,
        min: 0,
        max: 5,
        default: function() {
            if (this.ratings.length === 0) return 0;
            const sum = this.ratings.reduce((acc, curr) => acc + curr.rating, 0);
            return sum / this.ratings.length;
        }
    },
    measurement: {
        type: String,
        required: true
    },
    origin: {
        type: String,
        required: true,
        enum: ['local', 'imported']
    },
    ratings: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        rating: { type: Number, required: true, min: 0, max: 5 }
    }]
}, { timestamps: true });

export default mongoose.model("Product", productSchema);