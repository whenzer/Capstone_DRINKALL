import Product from '../models/product.model.js';

export const getLandingData = async (req, res) => {
    //get top 5 products by rating
    // populate the ratings userId field
    const topProducts = await Product.find().sort({ rating: -1 }).limit(5).populate('ratings.userId', 'firstname lastname');
    //get 5 random products from each category
    const categories = ['beer', 'wine', 'spirits', 'non-alcoholic'];
    const categoryProducts = {};
    for (const category of categories) {
        const products = await Product.aggregate([
            { $match: { category } },
            { $sample: { size: 5 } }
        ]);
        categoryProducts[category] = products;
    }
    res.json({ topProducts, categoryProducts });
};