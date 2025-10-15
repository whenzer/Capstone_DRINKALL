import express from 'express';
import { handleAftershipWebhook } from '../controllers/aftership.controller.js';

const router = express.Router();

router.post('/webhook', express.raw({ type: 'application/json' }), handleAftershipWebhook);

export default router;