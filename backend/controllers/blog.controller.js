import Blog from '../models/blog.model.js';
import User from '../models/user.model.js';
import cloudinary from '../config/cloudinary.js';

export const getAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find().populate('author', 'firstname lastname').populate('product', 'name image price');
        res.status(200).json({ success: true, data: blogs });
    }
    catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const getBlogById = async (req, res) => {
    const { id } = req.params;
    try {
        const blog = await Blog.findById(id).populate('author', 'firstname lastname').populate('product', 'name image price');
        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }
        res.status(200).json({ success: true, data: blog });
    }
    catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const createBlog = async (req, res) => {
    const { title, content, postType, images, product, otherProductName, ingredients } = req.body;
    try {
        // Ensure auth middleware set req.user
        const user = req.user;
        if (!user || !user.id) return res.status(401).json({ success: false, message: 'Unauthorized' });
        if (!title || !content) {
            return res.status(400).json({ success: false, message: "Title and content are required" });
        }

        const authorExists = await User.findById(user.id);
        if (!authorExists) {
            return res.status(404).json({ success: false, message: "Author not found" });
        }

        const payload = {
            title,
            content,
            postType: postType || 'Other',
            images: Array.isArray(images) ? images : [],
            author: authorExists._id,
            product: product || undefined,
            otherProductName: otherProductName || undefined,
            ingredients: Array.isArray(ingredients) ? ingredients : []
        };

        const newBlog = new Blog(payload);
        await newBlog.save();
        res.status(201).json({ success: true, message: "Blog created successfully", blog: newBlog });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const uploadImages = async (req, res) => {
    try {
        // multer will have placed files on req.files
        const files = req.files || [];
    const urls = [];
        for (const file of files) {
            // file.path will be available if using diskStorage; if buffer is provided, use cloudinary.uploader.upload_stream
            if (file.path) {
                const result = await cloudinary.uploader.upload(file.path, { folder: 'blog' });
                urls.push(result.secure_url);
            } else if (file.buffer) {
                // upload from buffer
                const streamifier = (await import('streamifier')).default;
                const uploadFromBuffer = () => new Promise((resolve, reject) => {
                    const stream = cloudinary.uploader.upload_stream({ folder: 'blog' }, (error, result) => {
                        if (error) return reject(error);
                        resolve(result);
                    });
                    streamifier.createReadStream(file.buffer).pipe(stream);
                });
                const result = await uploadFromBuffer();
                urls.push(result.secure_url);
            }
        }
        res.json({ success: true, urls });
    } catch (error) {
        console.error('Upload error', error);
        res.status(500).json({ success: false, message: 'Upload failed', error: error.message });
    }
}

export const updateBlog = async (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    try {
        const blog = await Blog.findById(id);
        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }
        Object.keys(updates).forEach(key => {
            blog[key] = updates[key];
        });
        await blog.save();
        res.status(200).json({ success: true, message: "Blog updated successfully", blog });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const deleteBlog = async (req, res) => {
    const { id } = req.params;
    try {
        // Find the blog first to validate permissions
        const blog = await Blog.findById(id);
        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }

        // Only the author or an admin may delete
        const isAuthor = blog.author && String(blog.author) === String(req.user.id);
        const isAdmin = req.user && req.user.role === 'admin';
        if (!isAuthor && !isAdmin) {
            return res.status(403).json({ success: false, message: "Unauthorized" });
        }

        await Blog.findByIdAndDelete(id);
        res.status(200).json({ success: true, message: "Blog deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const addComment = async (req, res) => {
    const { id } = req.params;
    const { comment } = req.body;
    try {
        const blog = await Blog.findById(id);
        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }
        blog.comments.push({ user: req.user.id, comment });
        await blog.save();
        res.status(200).json({ success: true, message: "Comment added successfully", blog });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const likeBlog = async (req, res) => {
    const { id } = req.params;
    try {
        const blog = await Blog.findById(id);
        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }
        if (blog.likes.includes(req.user.id)) {
            return res.status(400).json({ success: false, message: "You have already liked this blog" });
        }
        blog.likes.push(req.user.id);
        blog.dislikes = blog.dislikes.filter(userId => userId.toString() !== req.user.id);
        await blog.save();
        res.status(200).json({ success: true, message: "Blog liked successfully", blog });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const dislikeBlog = async (req, res) => {
    const { id } = req.params;
    try {
        const blog = await Blog.findById(id);
        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }
        if (blog.dislikes.includes(req.user.id)) {
            return res.status(400).json({ success: false, message: "You have already disliked this blog" });
        }
        blog.dislikes.push(req.user.id);
        blog.likes = blog.likes.filter(userId => userId.toString() !== req.user.id);
        await blog.save();
        res.status(200).json({ success: true, message: "Blog disliked successfully", blog });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}
