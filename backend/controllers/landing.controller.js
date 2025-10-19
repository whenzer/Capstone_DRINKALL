import Product from '../models/product.model.js';
import SiteConfig from '../models/siteconfig.model.js';

export const getLandingData = async (req, res) => {
    // Prefer explicitly featured products; if none, fallback to top-rated
    const featured = await Product.find({ isFeatured: true }).sort({ featuredRank: 1, updatedAt: -1 }).limit(5).populate('ratings.userId', 'firstname lastname');
    const topProducts = (featured && featured.length > 0)
        ? featured
        : await Product.find().sort({ rating: -1 }).limit(5).populate('ratings.userId', 'firstname lastname');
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
    // Load site config (title/description)
    let featuredTitle = 'Featured Products';
    let featuredDescription = "Hand-selected premium spirits from the world's finest distilleries";
    let featuredBgMode = 'color';
    let featuredBgColor = '#f5f5f5';
    let featuredBgImage = null;
    let fontHeading = 'Inter';
    let fontBody = 'Inter';
    let fontHeadingColor = '#111111';
    let fontBodyColor = '#6b7280';
    try {
        const cfg = await SiteConfig.findOne();
        if (cfg) {
            featuredTitle = cfg.featuredTitle || featuredTitle;
            featuredDescription = cfg.featuredDescription || featuredDescription;
            featuredBgMode = cfg.featuredBgMode || featuredBgMode;
            featuredBgColor = cfg.featuredBgColor || featuredBgColor;
            featuredBgImage = cfg.featuredBgImage || featuredBgImage;
            fontHeading = cfg.fontHeading || fontHeading;
            fontBody = cfg.fontBody || fontBody;
            fontHeadingColor = cfg.fontHeadingColor || fontHeadingColor;
            fontBodyColor = cfg.fontBodyColor || fontBodyColor;
        }
    } catch {}
    res.json({ topProducts, categoryProducts, featuredTitle, featuredDescription, featuredBgMode, featuredBgColor, featuredBgImage, fontHeading, fontBody, fontHeadingColor, fontBodyColor });
};