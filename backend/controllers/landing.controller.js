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
                // Ensure units are preserved for public rendering
                widthUnit: ['%','px','auto'].includes(cc?.layout?.widthUnit) ? cc.layout.widthUnit : '%',
                heightUnit: ['px','%','auto'].includes(cc?.layout?.heightUnit) ? cc.layout.heightUnit : 'px',
            },
            animation: (cc.animation && typeof cc.animation === 'object') ? {
                name: String(cc.animation.name || ''),
                duration: typeof cc.animation.duration === 'number' ? cc.animation.duration : 0.6,
                delay: typeof cc.animation.delay === 'number' ? cc.animation.delay : 0,
                iteration: (typeof cc.animation.iteration === 'number' || String(cc.animation.iteration).toLowerCase() === 'infinite')
                    ? cc.animation.iteration : 1,
                trigger: ['none','immediate','on-scroll-into-view','once-on-visible','hover'].includes(cc.animation.trigger) ? cc.animation.trigger : 'immediate',
                threshold: typeof cc.animation.threshold === 'number' ? cc.animation.threshold : 0.2,
                once: typeof cc.animation.once === 'boolean' ? cc.animation.once : true,
                hoverReset: typeof cc.animation.hoverReset === 'boolean' ? cc.animation.hoverReset : false,
            } : { name: '', duration: 0.6, delay: 0, iteration: 1, trigger: 'immediate', threshold: 0.2, once: true, hoverReset: false },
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
            style: (obj.style && typeof obj.style === 'object') ? obj.style : undefined,
            margin: (obj.margin && typeof obj.margin === 'object') ? obj.margin : undefined,
            boxShadow: (obj.boxShadow && typeof obj.boxShadow === 'object') ? obj.boxShadow : undefined,
            backdrop: (obj.backdrop && typeof obj.backdrop === 'object') ? obj.backdrop : undefined,
            layout: (obj.layout && typeof obj.layout === 'object') ? {
                type: ['flex', 'grid', 'absolute'].includes(obj.layout.type) ? obj.layout.type : 'flex',
                direction: ['horizontal', 'vertical'].includes(obj.layout.direction) ? obj.layout.direction : 'vertical',
                justifyContent: ['start', 'center', 'end', 'space-between', 'space-around', 'space-evenly'].includes(obj.layout.justifyContent) 
                    ? obj.layout.justifyContent : 'start',
                alignItems: ['start', 'center', 'end', 'stretch'].includes(obj.layout.alignItems) 
                    ? obj.layout.alignItems : 'start',
                gap: typeof obj.layout.gap === 'number' ? obj.layout.gap : 16,
                padding: {
                    top: typeof obj.layout.padding?.top === 'number' ? obj.layout.padding.top : 0,
                    right: typeof obj.layout.padding?.right === 'number' ? obj.layout.padding.right : 0,
                    bottom: typeof obj.layout.padding?.bottom === 'number' ? obj.layout.padding.bottom : 0,
                    left: typeof obj.layout.padding?.left === 'number' ? obj.layout.padding.left : 0
                },
                gridColumns: typeof obj.layout.gridColumns === 'number' ? Math.min(12, Math.max(1, obj.layout.gridColumns)) : 3,
                gridRows: typeof obj.layout.gridRows === 'number' ? Math.min(12, Math.max(1, obj.layout.gridRows)) : 1,
                containerWidth: ['full', 'contained', 'narrow'].includes(obj.layout.containerWidth) 
                    ? obj.layout.containerWidth : 'contained',
                verticalAlignment: ['top', 'center', 'bottom'].includes(obj.layout.verticalAlignment) 
                    ? obj.layout.verticalAlignment : 'top',
                horizontalAlignment: ['left', 'center', 'right'].includes(obj.layout.horizontalAlignment) 
                    ? obj.layout.horizontalAlignment : 'left'
            } : {
                type: 'flex',
                direction: 'vertical',
                justifyContent: 'start',
                alignItems: 'start',
                gap: 16,
                padding: { top: 0, right: 0, bottom: 0, left: 0 },
                gridColumns: 3,
                gridRows: 1,
                containerWidth: 'contained',
                verticalAlignment: 'top',
                horizontalAlignment: 'left'
            },
            height: (typeof obj.height === 'number') ? obj.height : (typeof obj.sectionHeight === 'number' ? obj.sectionHeight : 720),
            animation: (obj.animation && typeof obj.animation === 'object') ? {
                name: String(obj.animation.name || ''),
                duration: typeof obj.animation.duration === 'number' ? obj.animation.duration : 0.6,
                delay: typeof obj.animation.delay === 'number' ? obj.animation.delay : 0,
                iteration: (typeof obj.animation.iteration === 'number' || String(obj.animation.iteration).toLowerCase() === 'infinite')
                    ? obj.animation.iteration : 1,
                trigger: ['none','immediate','on-scroll-into-view','once-on-visible','hover'].includes(obj.animation.trigger) ? obj.animation.trigger : 'immediate',
                threshold: typeof obj.animation.threshold === 'number' ? obj.animation.threshold : 0.2,
                once: typeof obj.animation.once === 'boolean' ? obj.animation.once : true,
                hoverReset: typeof obj.animation.hoverReset === 'boolean' ? obj.animation.hoverReset : false,
            } : undefined,
            components,
    };
};

export const getLandingData = async (req, res) => {
    // Prefer explicitly featured products; if none, fallback to top-rated
    const featured = await Product.find({ isFeatured: true }).sort({ featuredRank: 1, updatedAt: -1 }).populate('ratings.userId', 'firstname lastname').populate('meta.collection', 'title').lean();
    featured.forEach(product => {
        product.meta.collection = product.meta.collection ? product.meta.collection.title : null;
    });
    const topProducts = (featured && featured.length > 0)
        ? featured
        : await Product.find().sort({ rating: -1 }).limit(5).populate('ratings.userId', 'firstname lastname');
    //get 5 random products from each category
    const categories = ['beer', 'wine', 'spirits', 'non-alcoholic'];
    const categoryProducts = {};
    for (const category of categories) {
        const products = await Product.aggregate([
            { $match: { 'meta.category': category } },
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