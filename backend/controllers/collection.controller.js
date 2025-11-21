import Collection from "../models/collection.model.js";
import cloudinary from "../config/cloudinary.js";
import Product from "../models/product.model.js";

// Create a new collection
// this is not html format wtf
export const createCollection = async (req, res) => {
    try {
        const { title, description, buttonText, displayImage, backgroundImage } = req.body;
        if (!displayImage) {
            return res.status(400).json({ message: 'Display image is required' });
        }
        if (!backgroundImage) {
            return res.status(400).json({ message: 'Background image is required' });
        }
        // upload images to Cloudinary (optional, if you want to store images there)
        const uploadImage = async (imageData, folder) => {
            if (!imageData) return null;
            const isDataUrl = imageData.startsWith('data:image/');
            const isCloudinaryUrl = /^https?:\/\/res\.cloudinary\.com\//i.test(imageData);
            if (isCloudinaryUrl) {
                return imageData; // already a Cloudinary URL
            }
            if (isDataUrl) {
                const result = await cloudinary.uploader.upload(imageData, { folder });
                return result.secure_url;
            }
            throw new Error('Invalid image format. Provide a base64 data URL or a Cloudinary URL.');
        }
        const displayImageUrl = await uploadImage(displayImage, 'drinkall_collections');
        const backgroundImageUrl = await uploadImage(backgroundImage, 'drinkall_collections');
        if (!title) {
            return res.status(400).json({ message: 'Title is required' });
        }
        if (!description) {
            return res.status(400).json({ message: 'Description is required' });
        }
        if (!buttonText) {
            return res.status(400).json({ message: 'Button text is required' });
        }
        if (description.trim().length === 0) {
            return res.status(400).json({ message: 'Description cannot be empty' });
        }
        const newCollection = new Collection({
            title,
            description,
            displayImage: displayImageUrl,
            backgroundImage: backgroundImageUrl,
            buttonText
        });
        await newCollection.save();
        res.status(201).json(newCollection);
    }
    catch (error) {
        res.status(500).json({ message: 'Error creating collection', error: error.message });
    }
};

export const editCollection = async (req, res) => {
    const collectionId = req.params.id;
    const { title, description, buttonText, displayImage, backgroundImage } = req.body;
    try {
        const collection = await Collection.findById(collectionId);
        if (!collection) {
            return res.status(404).json({ message: 'Collection not found' });
        }
        // Update fields if provided
        if (title) collection.title = title;
        if (description) collection.description = description;
        if (buttonText) collection.buttonText = buttonText;
        // delete previous images from cloudinary?
        if (displayImage) {
            const isDataUrl = displayImage.startsWith('data:image/');
            const isCloudinaryUrl = /^https?:\/\/res\.cloudinary\.com\//i.test(displayImage);
            if (isDataUrl) {
                const uploadResult = await cloudinary.uploader.upload(displayImage, { folder: 'drinkall_collections' });
                if (uploadResult.secure_url) {
                    try{
                        const imageUrl = collection.displayImage || '';
                        if (imageUrl && /^https?:\/\/res\.cloudinary\.com\//i.test(imageUrl)) {
                            const publicId = imageUrl
                                .replace(/^https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//i, '')
                                .split('/')
                                .filter(Boolean)
                                .slice(-2)
                                .join('/')
                                .split('.')[0];
                            if (publicId) {
                                await cloudinary.uploader.destroy(publicId).catch(() => {});
                            }
                        }
                    } catch {}
                    collection.displayImage = uploadResult.secure_url;
                }
            } else if (isCloudinaryUrl) {
                collection.displayImage = displayImage;
            } else {
                return res.status(400).json({ message: 'Invalid display image format. Provide a base64 data URL or a Cloudinary URL.' });
            }
        }
        if (backgroundImage) {
            const isDataUrl = backgroundImage.startsWith('data:image/');
            const isCloudinaryUrl = /^https?:\/\/res\.cloudinary\.com\//i.test(backgroundImage);
            if (isDataUrl) {
                const uploadResult = await cloudinary.uploader.upload(backgroundImage, { folder: 'drinkall_collections' });
                if (uploadResult.secure_url) {
                    try{
                        const imageUrl = collection.backgroundImage || '';
                        if (imageUrl && /^https?:\/\/res\.cloudinary\.com\//i.test(imageUrl)) {
                            const publicId = imageUrl
                                .replace(/^https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//i, '')
                                .split('/')
                                .filter(Boolean)
                                .slice(-2)
                                .join('/')
                                .split('.')[0];
                            if (publicId) {
                                await cloudinary.uploader.destroy(publicId).catch(() => {});
                            }
                        }
                    } catch {}
                    collection.backgroundImage = uploadResult.secure_url;
                }
            } else if (isCloudinaryUrl) {
                collection.backgroundImage = backgroundImage;
            } else {
                return res.status(400).json({ message: 'Invalid background image format. Provide a base64 data URL or a Cloudinary URL.' });
            }
        }
        await collection.save();
        res.status(200).json(collection);
    } catch (error) {
        res.status(500).json({ message: 'Error updating collection', error: error.message });
    }
}

export const deleteCollection = async (req, res) => {
    const collectionId = req.params.id;
    
    try {
        const collection = await Collection.findByIdAndDelete(collectionId);
        const products = await Product.find({ 'meta.collection': collectionId });
        if (products && products.length > 0) {
            for (const product of products) {
                product.meta.collection = null;
                await product.save();
            }
        }
        if (!collection) {
            return res.status(404).json({ message: 'Collection not found' });
        }
        // Optionally, delete images from Cloudinary
        if (collection.displayImage) {
            const publicId = collection.displayImage.split('/').slice(-1)[0].split('.')[0];
            await cloudinary.uploader.destroy(`drinkall_collections/${publicId}`);
        }
        if (collection.backgroundImage) {
            const publicId = collection.backgroundImage.split('/').slice(-1)[0].split('.')[0];
            await cloudinary.uploader.destroy(`drinkall_collections/${publicId}`);
        }
        res.status(200).json({ message: 'Collection deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting collection', error: error.message });
    }
}

export const getAllCollections = async (req, res) => {
    try {
        const collections = await Collection.find().sort({ createdAt: -1 }).populate('items');
        res.status(200).json(collections);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching collections', error: error.message });
    }
};
export const getCollectionById = async (req, res) => {
    const collectionId = req.params.id;
    try {
        const collection = await Collection.findById(collectionId).populate('items');
        if (!collection) {
            return res.status(404).json({ message: 'Collection not found' });
        }
        res.status(200).json(collection);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching collection', error: error.message });
    }
};

export const addItemToCollection = async (collectionId, itemId) => {
    try {
        const collection = await Collection.findById(collectionId);
        if (!collection) {
            throw new Error('Collection not found');
        }
        if (!collection.items.includes(itemId)) {
            collection.items.push(itemId);
            await collection.save();
        }
    } catch (error) {
        throw new Error('Error adding item to collection: ' + error.message);
    }
};
export const addItemToCollectionHandler = async (req, res) => {
    const collectionId = req.params.id;
    const { itemId } = req.body;
    try {
        await addItemToCollection(collectionId, itemId);
        await Product.findByIdAndUpdate(itemId, { 'meta.collection': collectionId });
        res.status(200).json({ message: 'Item added to collection' });
    } catch (error) {
        res.status(500).json({ message: 'Error adding item to collection', error: error.message });
    }
};

export const removeItemFromCollection = async (req, res) => {
    const collectionId = req.params.id;
    const { itemId } = req.body;
    try {
        const collection = await Collection.findById(collectionId);
        const product = await Product.findById(itemId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        if (!collection) {
            return res.status(404).json({ message: 'Collection not found' });
        }
        collection.items = collection.items.filter(id => id.toString() !== itemId);
        product.meta.collection = null;
        await collection.save();
        await product.save();
        res.status(200).json({ message: 'Item removed from collection' });
    } catch (error) {
        res.status(500).json({ message: 'Error removing item from collection', error: error.message });
    }
};