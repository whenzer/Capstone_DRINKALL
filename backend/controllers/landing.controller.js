import Product from '../models/product.model.js';
import Section from '../models/siteconfig.model.js';

// Helper: map a section subdocument/object to a flat, whitelisted response shape
const mapSectionOut = (s) => {
    const obj = (s && typeof s.toObject === 'function') ? s.toObject() : (s || {});
    const mapComponent = (c) => {
        const cc = (c && typeof c.toObject === 'function') ? c.toObject() : (c || {});
        return {
            id: String(cc.componentId || cc.id || ''),
            type: cc.type,
            properties: Array.isArray(cc.properties) ? cc.properties.map(p => ({
                name: p.name,
                type: p.type,
                label: p.label,
                defaultValue: p.defaultValue,
                options: Array.isArray(p.options) ? p.options : undefined,
                min: typeof p.min === 'number' ? p.min : undefined,
                max: typeof p.max === 'number' ? p.max : undefined,
                step: typeof p.step === 'number' ? p.step : undefined
            })) : [],
            props: (cc.props && typeof cc.props === 'object') ? cc.props : {},
            layout: {
                posMode: ['normal','absolute'].includes(cc?.layout?.posMode) ? cc.layout.posMode : 'normal',
                x: typeof cc?.layout?.x === 'number' ? cc.layout.x : 0,
                y: typeof cc?.layout?.y === 'number' ? cc.layout.y : 0,
                align: ['left','center','right'].includes(cc?.layout?.align) ? cc.layout.align : 'left',
                width: typeof cc?.layout?.width === 'number' ? cc.layout.width : 0,
                height: typeof cc?.layout?.height === 'number' ? cc.layout.height : 0,
                zIndex: typeof cc?.layout?.zIndex === 'number' ? cc.layout.zIndex : 0,
            },
            animation: (cc.animation && typeof cc.animation === 'object') ? {
                name: String(cc.animation.name || ''),
                duration: typeof cc.animation.duration === 'number' ? cc.animation.duration : 0.6,
                delay: typeof cc.animation.delay === 'number' ? cc.animation.delay : 0,
                iteration: typeof cc.animation.iteration === 'number' ? cc.animation.iteration : 1,
            } : { name: '', duration: 0.6, delay: 0, iteration: 1 },
            locked: typeof cc.locked === 'boolean' ? cc.locked : false,
            children: Array.isArray(cc.children) ? cc.children.map(mapComponent) : [],
        };
    };
    const components = Array.isArray(obj.components) ? obj.components.map(mapComponent) : [];
    return {
        id: String(obj.sectionId || obj.id || ''),
            name: typeof obj.name === 'string' ? obj.name : '',
            background: (obj.background && typeof obj.background === 'object') ? obj.background : {
                mode: obj.bgMode || 'color',
                color: obj.bgColor || '#f5f5f5',
                image: (typeof obj.bgImage === 'string' ? obj.bgImage : (obj.bgImage ?? null)),
            },
            height: (typeof obj.height === 'number') ? obj.height : (typeof obj.sectionHeight === 'number' ? obj.sectionHeight : 720),
            components,
    };
};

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
    // Load sections only
    let sections = [];
    try {
        const list = await Section.find().sort({ order: 1, updatedAt: -1 });
        sections = list.map((s) => mapSectionOut(s));
    } catch {}
    res.json({
        topProducts,
        categoryProducts,
        sections,
    });
};