import express from 'express';

import {
  getAllBlogs,
  createBlog,
  uploadImages,
} from '../controllers/blog.controller.js';

import multer from 'multer';
import authenticateToken from '../middleware/auth.token.js';
const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();

router.get('/', getAllBlogs);
router.post('/', authenticateToken, createBlog);
router.post('/upload-images', authenticateToken, upload.array('images'), uploadImages);

export default router;
