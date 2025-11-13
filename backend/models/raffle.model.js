import mongoose from "mongoose";   

const raffleSchema = new mongoose.Schema({
    status: {
        type: String,
        enum: ['Active', 'Completed', 'Cancelled'],
        default: 'Active'
    },
    prize: {
        type: String,
        required: true
    },
    participants: [{
        user:{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        order: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Order'
        }
    }],
    winner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    }
}, { timestamps: true });

export const Raffle = mongoose.model('Raffle', raffleSchema);