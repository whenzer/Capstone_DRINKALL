import express from 'express';
import { getLandingData } from '../controllers/landing.controller.js';
import { getAllCollections, getCollectionById } from '../controllers/collection.controller.js';

const router = express.Router();

router.get('/', getLandingData);
router.get('/collections', getAllCollections);
router.get('/collections/:id', getCollectionById);

export default router;