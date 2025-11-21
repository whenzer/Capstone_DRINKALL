import mongoose from 'mongoose';

const CollectionSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    displayImage: {
        type: String,
        required: true
    },
    backgroundImage: {
        type: String,
        required: false
    },
    items: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product'
    }],
    buttonText: {
        type: String,
        required: false
    }
}, {
    timestamps: true
});

const Collection = mongoose.model('Collection', CollectionSchema);

export default Collection;