import React, { useEffect, useRef } from 'react';
import registry from './registry';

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
    };
    animation?: {
        name?: string;
        duration?: number;
        delay?: number;
        iteration?: number;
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

        const play = () => {
            el.style.animationName = '';
            void el.offsetWidth;
            el.style.animationName = animName;
        };

        if (trigger === 'hover') {
            const onEnter = () => play();
            el.addEventListener('mouseenter', onEnter);
            return () => el.removeEventListener('mouseenter', onEnter);
        }
        if (trigger === 'on-scroll-into-view' || trigger === 'once-on-visible') {
            const threshold = (typeof (animation as any).threshold === 'number' && (animation as any).threshold >= 0 && (animation as any).threshold <= 1)
                ? (animation as any).threshold : 0.2;
            const once = typeof (animation as any).once === 'boolean' ? (animation as any).once : true;
            let played = false;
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
            return () => io.disconnect();
        }
        if (trigger === 'immediate' || trigger === 'none') {
            if (trigger === 'immediate') play();
            return;
        }
        // Fallback
        play();
    }, [animation?.name, (animation as any)?.trigger, (animation as any)?.threshold, (animation as any)?.once]);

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

    return <div ref={compRef} style={wrapperStyle} onClick={onClick}>{rendered}</div>;
};

export default DynamicComponent;