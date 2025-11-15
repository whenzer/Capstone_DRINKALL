import express from 'express';
import { getActiveRaffles } from '../controllers/raffle.controller.js';

const router = express.Router();

// Public: list active raffles
router.get('/', getActiveRaffles);

export default router;
