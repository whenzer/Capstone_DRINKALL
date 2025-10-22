import express from 'express';

import {
  getAllBlogs,
  createBlog,
  uploadImages,
} from '../controllers/blog.controller.js';

import authenticateToken from '../middleware/auth.token.js';

const router = express.Router();

router.get('/', getAllBlogs);
router.post('/', authenticateToken, createBlog);
router.post('/upload-images', authenticateToken, uploadImages);

export default router;
