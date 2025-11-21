import express from 'express';
import { createCollection, deleteCollection, editCollection, removeItemFromCollection, addItemToCollectionHandler } from '../controllers/collection.controller.js';
import authenticateAdmin from '../middleware/auth.admin.js';

const router = express.Router();
router.use(authenticateAdmin);

router.post('/create', createCollection);
router.put('/edit/:id', editCollection);
router.delete('/delete/:id', deleteCollection);
router.put('/:id/remove-item', removeItemFromCollection);
router.put('/:id/add-item', addItemToCollectionHandler);

export default router;