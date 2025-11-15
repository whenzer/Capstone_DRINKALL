import mongoose from "mongoose";   

const raffleSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        maxlength: 100,
        index: true
    },
    status: {
        type: String,
        enum: ['Active', 'Completed', 'Cancelled'],
        default: 'Active'
    },
    prize: {
        Image: {
            type: String
        },
        description: {
            type: String,
            required: true
        }

    },
    participants: [{
        user:{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        order: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Order'
        },
        ticket: {
            type: String,
            required: true
        }
    }],
    limit: {
        type: Number,
        required: true,
        min: 10
    },
    winners: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    }],
    maxwinners: {
        type: Number,
        default: 1,
        min: 1
    },
    drawn: {
        type: Boolean,
        default: false
    },
    minimumPurchase: {
        type: Number,
        default: 0,
        min: 0
    },
    deadline: {
        type: Date
    }
}, { timestamps: true });

const Raffle = mongoose.model('Raffle', raffleSchema);
export default Raffle;