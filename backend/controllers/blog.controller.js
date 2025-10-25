import Blog from '../models/blog.model.js';
import User from '../models/user.model.js';
import cloudinary from '../config/cloudinary.js';

export const getAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find().populate('author', 'firstname lastname').populate('product', 'name image price').populate('comments.user', 'firstname lastname').populate('likes', 'firstname lastname').populate('dislikes', 'firstname lastname');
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
    const { title, content, postType, images, product, productId, otherProductName, ingredients } = req.body;
    try {
        // Ensure auth middleware set req.user
        const user = req.user;
        if (!user || !user._id) return res.status(401).json({ success: false, message: 'Unauthorizedlol' });
        if (!title || !content) {
            return res.status(400).json({ success: false, message: "Title and content are required" });
        }

        const authorExists = await User.findById(user._id);
        if (!authorExists) {
            return res.status(404).json({ success: false, message: "Author not found" });
        }

        const payload = {
            title,
            content,
            postType: postType || 'Other',
            images: Array.isArray(images) ? images : [],
            author: authorExists._id,
            // prefer productId if provided (frontend sends productId)
            product: productId || product || undefined,
            otherProductName: otherProductName || undefined,
            ingredients: Array.isArray(ingredients) ? ingredients : []
        };

        const newBlog = new Blog(payload);
        const saved = await newBlog.save();
        // Return populated author and product so UI can render immediately
        const populated = await Blog.findById(saved._id)
          .populate('author', 'firstname lastname')
          .populate('product', 'name image price');
        res.status(201).json({ success: true, message: "Blog created successfully", blog: populated });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

export const uploadImages = async (req, res) => {
    try {
        // Accept base64 image strings in req.body.base64Images (array)
        const base64Images = Array.isArray(req.body?.base64Images) ? req.body.base64Images : [];
        const urls = [];

        for (const dataUrlOrBase64 of base64Images) {
            if (!dataUrlOrBase64 || typeof dataUrlOrBase64 !== 'string') continue;
            try {
                // Cloudinary accepts data URLs directly via uploader.upload
                // Ensure we send the data URL (data:image/...;base64,AAAA)
                const data = dataUrlOrBase64.startsWith('data:') ? dataUrlOrBase64 : `data:image/jpeg;base64,${dataUrlOrBase64}`;
                const result = await cloudinary.uploader.upload(data, { folder: 'blog' });
                if (result && result.secure_url) urls.push(result.secure_url);
            } catch (err) {
                console.error('cloudinary upload failed for one image', err);
                // keep trying other images but note the error
            }
        }

        if (base64Images.length > 0 && urls.length === 0) {
            // client sent images but none uploaded successfully
            return res.status(400).json({ success: false, message: 'Failed to upload images' });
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
        const isAuthor = blog.author && String(blog.author) === String(req.user._id);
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
        blog.comments.push({ user: req.user._id, comment });
        await blog.save();
        // Populate user data for the response
        const populatedBlog = await Blog.findById(id).populate('comments.user', 'firstname lastname');
        res.status(200).json({ success: true, message: "Comment added successfully", blog: populatedBlog });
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
        const uid = String(req.user._id);
        const hasLiked = blog.likes.some(u => String(u) === uid);
        const hasDisliked = blog.dislikes.some(u => String(u) === uid);

        if (hasLiked) {
            // Toggle off like
            blog.likes = blog.likes.filter(u => String(u) !== uid);
        } else {
            // Apply like and remove any dislike
            blog.likes.push(req.user._id);
            if (hasDisliked) {
                blog.dislikes = blog.dislikes.filter(u => String(u) !== uid);
            }
        }

        await blog.save();
        res.status(200).json({ success: true, message: hasLiked ? "Like removed" : "Blog liked successfully", blog });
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
        const uid = String(req.user._id);
        const hasDisliked = blog.dislikes.some(u => String(u) === uid);
        const hasLiked = blog.likes.some(u => String(u) === uid);

        if (hasDisliked) {
            // Toggle off dislike
            blog.dislikes = blog.dislikes.filter(u => String(u) !== uid);
        } else {
            // Apply dislike and remove any like
            blog.dislikes.push(req.user._id);
            if (hasLiked) {
                blog.likes = blog.likes.filter(u => String(u) !== uid);
            }
        }

        await blog.save();
        res.status(200).json({ success: true, message: hasDisliked ? "Dislike removed" : "Blog disliked successfully", blog });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const unlikeBlog = async (req, res) => {
    const { id } = req.params;
    try {
        const blog = await Blog.findById(id);
        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }
        blog.likes = blog.likes.filter(userId => userId.toString() !== req.user._id);
        await blog.save();
        res.status(200).json({ success: true, message: "Blog unliked successfully", blog });
    }
    catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const undislikeBlog = async (req, res) => {
    const { id } = req.params;
    try {
        const blog = await Blog.findById(id);
        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }
        blog.dislikes = blog.dislikes.filter(userId => userId.toString() !== req.user._id);
        await blog.save();
        res.status(200).json({ success: true, message: "Blog undisliked successfully", blog });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const deleteComment = async (req, res) => {
    const { blogId, commentId } = req.params;
    try {
        const blog = await Blog.findById(blogId);
        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }
        const comment = blog.comments.id(commentId);
        if (!comment) {
            return res.status(404).json({ success: false, message: "Comment not found" });
        }
        const isCommentAuthor = comment.user && String(comment.user) === String(req.user._id);
        const isAdmin = req.user && req.user.role === 'admin';
        if (!isCommentAuthor && !isAdmin) {
            return res.status(403).json({ success: false, message: "Unauthorized" });
        }
        comment.deleteOne();
        await blog.save();
        res.status(200).json({ success: true, message: "Comment deleted successfully", blog });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const editBlog = async (req, res) => {
    const { id } = req.params;
    const { title, content, ingredients, product, image } = req.body;
    try {
        const blog = await Blog.findById(id);
        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }
        // Only the author can edit
        const isAuthor = blog.author && String(blog.author) === String(req.user._id);
        if (!isAuthor) {
            return res.status(403).json({ success: false, message: "Unauthorized" });
        }
        blog.title = title;
        blog.content = content;
        blog.ingredients = ingredients;
        blog.product = product;
        blog.images = [];
        if (image) {
            // reupload images to cloudinary
            try{
                
                // delete the old image from cloudinary first
                if (blog.images && blog.images.length > 0) {
                    const publicId = blog.images[0].split('/').pop().split('.')[0];
                    await cloudinary.uploader.destroy(publicId, { folder: 'blog' });
                }
                // Ensure we send the data URL (data:image/...;base64,AAAA)
                const data = image.startsWith('data:') ? image : `data:image/jpeg;base64,${image}`;
                const result = await cloudinary.uploader.upload(data, { folder: 'blog' });
                if (result && result.secure_url) {
                    blog.images = [result.secure_url];
                }
            } catch (err) {
                console.error('cloudinary upload failed for blog edit', err);
                return res.status(500).json({ success: false, message: 'Image upload failed', error: err.message });
            }
        }
        await blog.save();
        res.status(200).json({ success: true, message: "Blog updated successfully", blog });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}