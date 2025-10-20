import React from 'react';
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

    // Apply animations
    if (animation?.name) {
        const duration = typeof animation.duration === 'number' ? animation.duration : 0.6;
        const delay = typeof animation.delay === 'number' ? animation.delay : 0;
        const iteration = (typeof animation.iteration === 'number' || String(animation.iteration).toLowerCase() === 'infinite')
          ? (String(animation.iteration).toLowerCase() === 'infinite' ? 'infinite' : animation.iteration)
          : 1;
        Object.assign(wrapperStyle, {
            animationName: animation.name,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
            animationIterationCount: String(iteration),
            animationFillMode: 'both',
            animationTimingFunction: 'ease-out',
            willChange: 'opacity, transform'
        });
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

    return <div style={wrapperStyle} onClick={onClick}>{rendered}</div>;
};

export default DynamicComponent;