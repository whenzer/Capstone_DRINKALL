import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    comment: {
        type: String,
        required: true
    }
}, { timestamps: true });

const blogSchema = new mongoose.Schema({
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
            measure: { type: Number },
            unit: { 
                type: String,
                enum: ['ml', 'oz', 'tsp', 'tbsp', 'cup', 'dash', 'part', 'slice', 'wedge', 'piece', 'pinch']
            }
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
                ref: 'User',
                required: true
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
