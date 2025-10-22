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
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
});

const Blog = mongoose.model('Blog', blogSchema);
export default Blog;
