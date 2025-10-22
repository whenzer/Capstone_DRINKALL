import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema({
    postType:{
        type: String,
        enum: ['Review', 'Recipe']
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    content: {
        type: String,
        required: true
    },
    images: [
        {
            type: String
        }
    ],
    postType: {
        type: String,
        enum: ['Review', 'Recipe', 'Other'],
        default: 'Other'
    },
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product'
    },
    otherProductName: {
        type: String
    },
    ingredients: [
        {
            name: { type: String },
            measure: { type: String }
        }
    ],
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    comments: [
        {
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            },
            comment: {
                type: String,
                required: true
            }
        }
    ],
    likes: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
    ], 
    dislikes: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
    ]
}, { timestamps: true
});

const Blog = mongoose.model('Blog', blogSchema);
export default Blog;
