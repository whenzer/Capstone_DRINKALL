

export const getAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find().populate('author', 'firstname lastname');
        res.status(200).json({ success: true, data: blogs });
    }
    catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

export const getBlogById = async (req, res) => {
    const { id } = req.params;
    try {
        const blog = await Blog.findById(id).populate('author', 'firstname lastname');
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
    const blog = req.body;
    try {
        if (!blog.title || !blog.content || !blog.author) {
            return res.status(400).json({ success: false, message: "Title, content, and author are required" });
        }
        const authorExists = await User.findById(blog.author);
        if (!authorExists) {
            return res.status(404).json({ success: false, message: "Author not found" });
        }
        const newBlog = new Blog(blog);
        await newBlog.save();
        res.status(201).json({ success: true, message: "Blog created successfully", blog: newBlog });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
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
        const blog = await Blog.findByIdAndDelete(id);
        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }
        if(!blog.author && !blog.author.toString() === req.user.id || req.user.role !== 'admin') {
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
