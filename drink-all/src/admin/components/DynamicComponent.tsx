import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import registry from './registry';
import { getAnimationProps, useAnimationTrigger } from '../../utils/animationAdapters';

interface Props {
    type: string;
    props?: Record<string, any>;
    layout?: {
        posMode?: 'normal' | 'absolute';
        x?: number;
        y?: number;
        align?: 'left' | 'center' | 'right';
        width?: number;
        widthUnit?: '%' | 'px' | 'auto';
        height?: number;
        heightUnit?: 'px' | '%' | 'auto';
        zIndex?: number;
        // render into a top-level overlay to escape parent stacking contexts
        portal?: boolean;
    };
    animation?: {
        name?: string;
        duration?: number;
        delay?: number;
        iteration?: number | string;
        trigger?: 'none' | 'immediate' | 'on-scroll-into-view' | 'once-on-visible' | 'hover';
        threshold?: number;
        once?: boolean;
        hoverReset?: boolean;
        engine?: string;
        whileHover?: {
            scale?: number;
            rotate?: number;
            x?: number;
            y?: number;
            opacity?: number;
            [key: string]: any;
        };
        whileTap?: {
            scale?: number;
            rotate?: number;
            x?: number;
            y?: number;
            opacity?: number;
            [key: string]: any;
        };
        engineConfig?: Record<string, any>;
    };
    children?: Array<any>;
}

const DynamicComponent: React.FC<Props> = ({ type, props = {}, layout = {}, animation = {}, children = [] }) => {
    const definition = registry.get(type);
    if (!definition) {
        return <div style={{ color: '#999', fontSize: 14 }}>Unsupported component: {type}</div>;
    }

    // Calculate wrapper styles based on layout
    const wrapperStyle: React.CSSProperties = {};
    if (layout?.posMode === 'absolute') {
        Object.assign(wrapperStyle, {
            position: 'absolute',
            left: `${layout.x ?? 0}%`,
            top: `${layout.y ?? 0}%`,
            zIndex: layout?.zIndex ?? 1,
        });
    }

    // Always apply zIndex if provided (for normal flow as well)
    if (typeof layout?.zIndex === 'number') {
        (wrapperStyle as any).zIndex = layout.zIndex;
    }

    // If zIndex is provided but element is not absolutely positioned, give it a positioning
    // context so z-index will take effect. Do not override absolute positioning.
    if (typeof layout?.zIndex === 'number' && layout?.posMode !== 'absolute') {
        if (!((wrapperStyle as any).position)) {
            (wrapperStyle as any).position = 'relative';
        }
    }

    // Apply width/height
    if (layout?.widthUnit === 'auto') {
        wrapperStyle.width = 'auto';
    } else if (typeof layout?.width === 'number' && layout.width > 0) {
        const wu = layout.widthUnit === 'px' ? 'px' : '%';
        wrapperStyle.width = `${layout.width}${wu}`;
    }
    if (layout?.heightUnit === 'auto') {
        wrapperStyle.height = 'auto';
    } else if (layout?.heightUnit === '%') {
        if (typeof layout?.height === 'number' && layout.height > 0) {
            wrapperStyle.height = `${layout.height}%`;
        }
    } else if (typeof layout?.height === 'number' && layout.height > 0) {
        wrapperStyle.height = `${layout.height}px`;
    }

    // Apply base animation styles; actual triggering is managed with hooks for triggers
    const compRef = useRef<HTMLDivElement | null>(null);
    // Spacing: margin & padding
    const margin = (props as any)?.margin;
    if (margin && typeof margin === 'object') {
        const { top = 0, right = 0, bottom = 0, left = 0 } = margin;
        (wrapperStyle as any).marginTop = top;
        (wrapperStyle as any).marginRight = right;
        (wrapperStyle as any).marginBottom = bottom;
        (wrapperStyle as any).marginLeft = left;
    }
    const padding = (props as any)?.padding;
    if (padding && typeof padding === 'object') {
        const { top = 0, right = 0, bottom = 0, left = 0 } = padding;
        (wrapperStyle as any).paddingTop = top;
        (wrapperStyle as any).paddingRight = right;
        (wrapperStyle as any).paddingBottom = bottom;
        (wrapperStyle as any).paddingLeft = left;
    }

    // Corner radius (per-corner via props.style.borderRadius)
    const br = (props as any)?.style?.borderRadius || {};
    if (br) {
        (wrapperStyle as any).borderTopLeftRadius = typeof br.topLeft === 'number' ? `${br.topLeft}px` : undefined;
        (wrapperStyle as any).borderTopRightRadius = typeof br.topRight === 'number' ? `${br.topRight}px` : undefined;
        (wrapperStyle as any).borderBottomRightRadius = typeof br.bottomRight === 'number' ? `${br.bottomRight}px` : undefined;
        (wrapperStyle as any).borderBottomLeftRadius = typeof br.bottomLeft === 'number' ? `${br.bottomLeft}px` : undefined;
        // ensure clipping of child content where needed
        if (br.topLeft || br.topRight || br.bottomRight || br.bottomLeft) {
            (wrapperStyle as any).overflow = (wrapperStyle as any).overflow || 'hidden';
        }
    }

    // Box shadow
    const boxShadow = (props as any)?.boxShadow;
    if (boxShadow && typeof boxShadow === 'object') {
        const { x = 0, y = 0, blur = 0, spread = 0, color = 'rgba(0,0,0,0.2)' } = boxShadow;
        (wrapperStyle as any).boxShadow = `${x}px ${y}px ${blur}px ${spread}px ${color}`;
    }

    // Border
    const border = (props as any)?.border;
    if (border && typeof border === 'object') {
        const width = Number(border.width) || 0;
        const style = String(border.style || 'solid');
        const color = String(border.color || '#000000');
        (wrapperStyle as any).border = width > 0 && style !== 'none' ? `${width}px ${style} ${color}` : 'none';
    }

    // Backdrop filter
    const backdrop = (props as any)?.backdrop;
    if (backdrop?.enabled) {
        const filters: string[] = [];
        const blur = Number(backdrop.blur) || 0;
        const brightness = Number(backdrop.brightness) || 100;
        const contrast = Number(backdrop.contrast) || 100;
        const saturate = Number(backdrop.saturate) || 100;
        if (blur > 0) filters.push(`blur(${blur}px)`);
        if (brightness !== 100) filters.push(`brightness(${brightness}%)`);
        if (contrast !== 100) filters.push(`contrast(${contrast}%)`);
        if (saturate !== 100) filters.push(`saturate(${saturate}%)`);
        if (filters.length) (wrapperStyle as any).backdropFilter = filters.join(' ');
        (wrapperStyle as any).WebkitBackdropFilter = (wrapperStyle as any).backdropFilter; // Safari
        (wrapperStyle as any).backgroundClip = (wrapperStyle as any).backgroundClip || 'padding-box';
    }
    if (animation?.name) {
        const duration = typeof animation.duration === 'number' ? animation.duration : 0.6;
        const delay = typeof animation.delay === 'number' ? animation.delay : 0;
        const iteration = (typeof animation.iteration === 'number' || String(animation.iteration).toLowerCase() === 'infinite')
          ? (String(animation.iteration).toLowerCase() === 'infinite' ? 'infinite' : animation.iteration)
          : 1;
        Object.assign(wrapperStyle, {
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
            animationIterationCount: String(iteration),
            animationFillMode: 'both',
            animationTimingFunction: 'ease-out',
            willChange: 'opacity, transform'
        });
    }

    useEffect(() => {
        const el = compRef.current;
        if (!el || !animation?.name) return;
        const animName = String(animation.name);
        const trigger = (animation as any).trigger || 'immediate';
        const threshold = (typeof (animation as any).threshold === 'number' && (animation as any).threshold >= 0 && (animation as any).threshold <= 1)
            ? (animation as any).threshold : 0.2;
        const once = typeof (animation as any).once === 'boolean' ? (animation as any).once : true;
        const hoverReset = !!(animation as any).hoverReset;
        let played = false;

        const play = () => {
            el.style.animationName = '';
            void el.offsetWidth;
            el.style.animationName = animName;
        };

        if (trigger === 'hover') {
            const onEnter = () => {
                if (once && played) return;
                play();
                played = true;
            };
            el.addEventListener('mouseenter', onEnter);
            return () => el.removeEventListener('mouseenter', onEnter);
        }
        if (trigger === 'on-scroll-into-view' || trigger === 'once-on-visible') {
            const io = new IntersectionObserver((entries) => {
                entries.forEach((en) => {
                    if (en.isIntersecting && en.intersectionRatio >= threshold) {
                        if (once && played) return;
                        play();
                        played = true;
                    } else if (!once && trigger === 'on-scroll-into-view') {
                        el.style.animationName = '';
                    }
                });
            }, { threshold: [threshold] });
            io.observe(el);
            let hoverAdded = false;
            const onEnter = () => play();
            if (hoverReset) {
                hoverAdded = true;
                el.addEventListener('mouseenter', onEnter);
            }
            return () => {
                io.disconnect();
                if (hoverAdded) el.removeEventListener('mouseenter', onEnter);
            };
        }
        if (trigger === 'immediate' || trigger === 'none') {
            if (trigger === 'immediate') play();
            if (hoverReset) {
                const onEnter = () => play();
                el.addEventListener('mouseenter', onEnter);
                return () => el.removeEventListener('mouseenter', onEnter);
            }
            return;
        }
        // Fallback
        play();
    }, [animation?.name, (animation as any)?.trigger, (animation as any)?.threshold, (animation as any)?.once, (animation as any)?.hoverReset]);

    // Create / reuse a top-level overlay root when layout.portal is enabled
    useEffect(() => {
        if (!layout?.portal) return;
        let root = document.getElementById('landing-overlay-root') as HTMLElement | null;
        if (!root) {
            root = document.createElement('div');
            root.id = 'landing-overlay-root';
            // Ensure it's on top by default
            root.style.position = 'relative';
            root.style.pointerEvents = 'none';
            document.body.appendChild(root);
        }
        return () => {
            // don't remove the root — shared across components
        };
    }, [layout?.portal]);

    // Apply opacity: optionally isolate so children keep full opacity
    const isolateOpacity = !!(props as any)?.isolateOpacity;
    const ownOpacity = (props as any)?.opacity;
    if (typeof ownOpacity === 'number') {
        if (!isolateOpacity) {
            (wrapperStyle as any).opacity = ownOpacity;
        } else if (ownOpacity < 1) {
            // Use overlay approach to visually dim without affecting children
            (wrapperStyle as any).position = (wrapperStyle as any).position || 'relative';
        }
    }

    // Click-through if onClickUrl is provided
    let onClick: React.MouseEventHandler<HTMLDivElement> | undefined;
    if (props && typeof props.onClickUrl === 'string' && props.onClickUrl.trim()) {
        const url = props.onClickUrl.trim();
        onClick = (e) => {
            e.stopPropagation();
            try {
                const openInNew = !!(props as any).onClickNewTab;
                if (openInNew) {
                    window.open(url, '_blank');
                } else {
                    window.location.href = url;
                }
            } catch {}
        };
        (wrapperStyle as any).cursor = 'pointer';
    }

    // Render the component using the registry's render function
    const rendered = definition.render({
        ...props,
        children: children.map(child => (
            <DynamicComponent
                key={child.id || child.componentId}
                type={child.type}
                props={child.props}
                layout={child.layout}
                animation={child.animation}
                children={child.children}
            />
        ))
    });

    // When isolateOpacity is enabled and opacity < 1, render overlay sibling
    const overlayNeeded = isolateOpacity && typeof ownOpacity === 'number' && ownOpacity < 1;
    // Support applying custom class names provided in props (space-separated)
    const extraClass = (props as any)?.className || (props as any)?.classNames || '';
    const classNameAttr = extraClass ? String(extraClass) : undefined;

    // Get animation props for the specified engine
    const animationProps = getAnimationProps(animation);

    // Use animation trigger hook for intersection-based animations
    useAnimationTrigger(animation, compRef);

    let animatedContent: React.ReactElement;

    if (animationProps && animation?.engine === 'framer-motion') {
        // Dynamically import framer-motion to avoid bundle issues
        const MotionDiv = React.lazy(() => import('framer-motion').then(mod => ({ default: mod.motion.div })));
        animatedContent = (
            <React.Suspense fallback={<div style={wrapperStyle} onClick={onClick} className={classNameAttr} data-component-type={type}>
                {overlayNeeded && (
                    <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: Math.max(0, Math.min(1, 1 - ownOpacity)), pointerEvents: 'none' }} />
                )}
                {rendered}
            </div>}>
                <MotionDiv {...animationProps} style={wrapperStyle} onClick={onClick} className={classNameAttr} data-component-type={type}>
                    {overlayNeeded && (
                        <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: Math.max(0, Math.min(1, 1 - ownOpacity)), pointerEvents: 'none' }} />
                    )}
                    {rendered}
                </MotionDiv>
            </React.Suspense>
        );
    } else if (animationProps && animation?.engine === 'react-spring') {
        // Dynamically import react-spring
        const SpringDiv = React.lazy(() => import('@react-spring/web').then(mod => ({ default: mod.animated.div })));
        animatedContent = (
            <React.Suspense fallback={<div style={wrapperStyle} onClick={onClick} className={classNameAttr} data-component-type={type}>
                {overlayNeeded && (
                    <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: Math.max(0, Math.min(1, 1 - ownOpacity)), pointerEvents: 'none' }} />
                )}
                {rendered}
            </div>}>
                <SpringDiv {...animationProps} style={wrapperStyle} onClick={onClick} className={classNameAttr} data-component-type={type}>
                    {overlayNeeded && (
                        <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: Math.max(0, Math.min(1, 1 - ownOpacity)), pointerEvents: 'none' }} />
                    )}
                    {rendered}
                </SpringDiv>
            </React.Suspense>
        );
    } else if (animationProps && animation?.engine === 'gsap') {
        // GSAP animation using ref-based approach
        const gsapRef = React.useRef<HTMLDivElement>(null);
        React.useEffect(() => {
            if (gsapRef.current && animationProps) {
                import('gsap').then(gsap => {
                    gsap.default.to(gsapRef.current, animationProps);
                });
            }
        }, [animationProps]);
        animatedContent = (
            <div ref={gsapRef} style={wrapperStyle} onClick={onClick} className={classNameAttr} data-component-type={type}>
                {overlayNeeded && (
                    <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: Math.max(0, Math.min(1, 1 - ownOpacity)), pointerEvents: 'none' }} />
                )}
                {rendered}
            </div>
        );
    } else {
        // Default CSS animation or no animation
        animatedContent = (
            <div ref={compRef} style={wrapperStyle} onClick={onClick} className={classNameAttr} data-component-type={type}>
                {overlayNeeded && (
                    <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: Math.max(0, Math.min(1, 1 - ownOpacity)), pointerEvents: 'none' }} />
                )}
                {rendered}
            </div>
        );
    }

    // If portal rendering is requested and a portal root exists, render into it
    if (layout?.portal && typeof document !== 'undefined') {
        let root = document.getElementById('landing-overlay-root');
        if (!root) {
            root = document.createElement('div');
            root.id = 'landing-overlay-root';
            // place it fixed to cover the viewport and allow highest z stacking
            root.style.position = 'fixed';
            root.style.inset = '0';
            root.style.pointerEvents = 'none';
            root.style.zIndex = '2147483000';
            document.body.appendChild(root);
        }
        // Ensure the content can still receive pointer events if needed
        return createPortal(
            <div style={{ pointerEvents: 'auto' }}>
                {animatedContent}
            </div>,
            root
        );
    }

    return animatedContent;
};

export default DynamicComponent;