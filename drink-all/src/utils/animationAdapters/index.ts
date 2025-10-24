import React from 'react';

// Type definitions for animation config
export interface AnimationConfig {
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
  engineConfig?: {
    easing?: string;
    damping?: string;
    loop?: string;
    stiffness?: string;
    mass?: string;
    velocity?: string;
    from?: string;
    to?: string;
    keyframes?: string;
    direction?: string;
    autoplay?: string;
    lottieFile?: string;
    [key: string]: any;
  };
}

// Engine availability check
const isEngineAvailable = (engine: string): boolean => {
  try {
    switch (engine) {
      case 'framer-motion':
        return typeof window !== 'undefined' && !!(window as any).motion;
      case 'react-spring':
        return typeof window !== 'undefined' && !!(window as any).useSpring;
      case 'gsap':
        return typeof window !== 'undefined' && !!(window as any).gsap;
      case 'motionone':
        return typeof window !== 'undefined' && !!(window as any).animate;
      case 'lottie':
        return typeof window !== 'undefined' && !!(window as any).Lottie;
      case 'animejs':
        return typeof window !== 'undefined' && !!(window as any).anime;
      case 'react-transition-group':
        return true; // Always available if imported
      default:
        return false;
    }
  } catch {
    return false;
  }
};

// Framer Motion adapter
export const createFramerMotionProps = (config: AnimationConfig): any => {
  if (!isEngineAvailable('framer-motion')) return null;

  const { duration = 0.6, delay = 0, iteration = 1, engineConfig = {}, whileHover, whileTap } = config;
  const { easing = 'easeOut', damping, stiffness, mass } = engineConfig;

  const baseProps: any = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: {
      duration,
      delay,
      ease: easing,
    },
  };

  // Handle iterations
  if (iteration === 'infinite') {
    baseProps.transition.repeat = Infinity;
  } else if (typeof iteration === 'number' && iteration > 1) {
    baseProps.transition.repeat = iteration - 1;
  }

  // Spring physics if damping/stiffness provided
  if (damping || stiffness) {
    baseProps.transition = {
      ...baseProps.transition,
      type: 'spring',
      damping: damping ? parseFloat(damping) : 10,
      stiffness: stiffness ? parseFloat(stiffness) : 100,
      mass: mass ? parseFloat(mass) : 1,
    };
  }

  // Add whileHover if specified
  if (whileHover) {
    baseProps.whileHover = whileHover;
  }

  // Add whileTap if specified
  if (whileTap) {
    baseProps.whileTap = whileTap;
  }

  // Map animation names to Framer Motion variants
  const name = config.name || '';
  switch (name) {
    case 'fadeIn':
      baseProps.initial = { opacity: 0 };
      baseProps.animate = { opacity: 1 };
      break;
    case 'slideUp':
      baseProps.initial = { opacity: 0, y: 50 };
      baseProps.animate = { opacity: 1, y: 0 };
      break;
    case 'slideDown':
      baseProps.initial = { opacity: 0, y: -50 };
      baseProps.animate = { opacity: 1, y: 0 };
      break;
    case 'slideLeft':
      baseProps.initial = { opacity: 0, x: 50 };
      baseProps.animate = { opacity: 1, x: 0 };
      break;
    case 'slideRight':
      baseProps.initial = { opacity: 0, x: -50 };
      baseProps.animate = { opacity: 1, x: 0 };
      break;
    case 'zoomIn':
      baseProps.initial = { opacity: 0, scale: 0.8 };
      baseProps.animate = { opacity: 1, scale: 1 };
      break;
    case 'rotateIn':
      baseProps.initial = { opacity: 0, rotate: -180 };
      baseProps.animate = { opacity: 1, rotate: 0 };
      break;
    case 'bounceIn':
      baseProps.initial = { opacity: 0, scale: 0.3 };
      baseProps.animate = { opacity: 1, scale: 1 };
      baseProps.transition = { ...baseProps.transition, type: 'spring', bounce: 0.5 };
      break;
    default:
      // Custom animation or no animation
      break;
  }

  return baseProps;
};

// React Spring adapter
export const createReactSpringProps = (config: AnimationConfig): any => {
  if (!isEngineAvailable('react-spring')) return null;

  const { duration = 0.6, delay = 0, iteration = 1, engineConfig = {} } = config;
  const { damping, stiffness, mass } = engineConfig;

  const baseProps: any = {
    from: { opacity: 0 },
    to: { opacity: 1 },
    config: {
      duration: duration * 1000,
      delay: delay * 1000,
    },
  };

  // Spring physics
  if (damping || stiffness) {
    baseProps.config = {
      damping: damping ? parseFloat(damping) : 10,
      stiffness: stiffness ? parseFloat(stiffness) : 100,
      mass: mass ? parseFloat(mass) : 1,
    };
  }

  // Handle iterations
  if (iteration === 'infinite') {
    baseProps.loop = true;
  } else if (typeof iteration === 'number' && iteration > 1) {
    baseProps.loop = { reverse: false };
  }

  // Map animation names
  const name = config.name || '';
  switch (name) {
    case 'fadeIn':
      baseProps.from = { opacity: 0 };
      baseProps.to = { opacity: 1 };
      break;
    case 'slideUp':
      baseProps.from = { opacity: 0, transform: 'translateY(50px)' };
      baseProps.to = { opacity: 1, transform: 'translateY(0px)' };
      break;
    case 'slideDown':
      baseProps.from = { opacity: 0, transform: 'translateY(-50px)' };
      baseProps.to = { opacity: 1, transform: 'translateY(0px)' };
      break;
    case 'zoomIn':
      baseProps.from = { opacity: 0, transform: 'scale(0.8)' };
      baseProps.to = { opacity: 1, transform: 'scale(1)' };
      break;
    default:
      break;
  }

  return baseProps;
};

// GSAP adapter
export const createGSAPProps = (config: AnimationConfig): any => {
  if (!isEngineAvailable('gsap')) return null;

  const { duration = 0.6, delay = 0, iteration = 1, engineConfig = {} } = config;
  const { easing = 'power2.out' } = engineConfig;

  const gsapProps: any = {
    duration,
    delay,
    ease: easing,
  };

  // Handle iterations
  if (iteration === 'infinite') {
    gsapProps.repeat = -1;
  } else if (typeof iteration === 'number' && iteration > 1) {
    gsapProps.repeat = iteration - 1;
  }

  // Map animation names to GSAP properties
  const name = config.name || '';
  switch (name) {
    case 'fadeIn':
      gsapProps.opacity = 1;
      break;
    case 'slideUp':
      gsapProps.y = 0;
      gsapProps.opacity = 1;
      break;
    case 'slideDown':
      gsapProps.y = 0;
      gsapProps.opacity = 1;
      break;
    case 'zoomIn':
      gsapProps.scale = 1;
      gsapProps.opacity = 1;
      break;
    default:
      gsapProps.opacity = 1;
      break;
  }

  return gsapProps;
};

// Motion One adapter
export const createMotionOneProps = (config: AnimationConfig): any => {
  if (!isEngineAvailable('motionone')) return null;

  const { duration = 0.6, delay = 0, iteration = 1, engineConfig = {} } = config;
  const { easing = 'ease-out' } = engineConfig;

  const baseProps: any = {
    duration: `${duration}s`,
    delay: `${delay}s`,
    easing,
  };

  // Handle iterations
  if (iteration === 'infinite') {
    baseProps.iterations = Infinity;
  } else if (typeof iteration === 'number') {
    baseProps.iterations = iteration;
  }

  // Map animation names
  const name = config.name || '';
  switch (name) {
    case 'fadeIn':
      baseProps.opacity = [0, 1];
      break;
    case 'slideUp':
      baseProps.transform = ['translateY(50px)', 'translateY(0px)'];
      baseProps.opacity = [0, 1];
      break;
    case 'zoomIn':
      baseProps.transform = ['scale(0.8)', 'scale(1)'];
      baseProps.opacity = [0, 1];
      break;
    default:
      baseProps.opacity = [0, 1];
      break;
  }

  return baseProps;
};

// Lottie adapter
export const createLottieProps = (config: AnimationConfig): any => {
  if (!isEngineAvailable('lottie')) return null;

  const { iteration = 1, engineConfig = {} } = config;
  const { loop = 'false', autoplay = 'true', lottieFile } = engineConfig;

  const baseProps: any = {
    autoplay: autoplay === 'true',
    loop: loop === 'true' || loop === 'infinite' || iteration === 'infinite',
  };

  if (lottieFile) {
    try {
      baseProps.animationData = JSON.parse(lottieFile); // Assume JSON string
    } catch {
      // Invalid JSON, skip
    }
  }

  return baseProps;
};

// Anime.js adapter
export const createAnimeProps = (config: AnimationConfig): any => {
  if (!isEngineAvailable('animejs')) return null;

  const { duration = 0.6, delay = 0, iteration = 1, engineConfig = {} } = config;
  const { easing = 'easeOutQuad' } = engineConfig;

  const baseProps: any = {
    duration: duration * 1000,
    delay: delay * 1000,
    easing,
  };

  // Handle iterations
  if (iteration === 'infinite') {
    baseProps.loop = true;
  } else if (typeof iteration === 'number') {
    baseProps.loop = iteration;
  }

  // Map animation names
  const name = config.name || '';
  switch (name) {
    case 'fadeIn':
      baseProps.opacity = [0, 1];
      break;
    case 'slideUp':
      baseProps.translateY = [50, 0];
      baseProps.opacity = [0, 1];
      break;
    case 'zoomIn':
      baseProps.scale = [0.8, 1];
      baseProps.opacity = [0, 1];
      break;
    default:
      baseProps.opacity = [0, 1];
      break;
  }

  return baseProps;
};

// React Transition Group adapter
export const createTransitionGroupProps = (config: AnimationConfig): any => {
  if (!isEngineAvailable('react-transition-group')) return null;

  const { duration = 0.6, delay = 0 } = config;

  return {
    timeout: (duration + delay) * 1000,
    classNames: config.name || 'fade',
  };
};

// Main adapter function
export const getAnimationProps = (config: AnimationConfig): any => {
  const engine = config.engine;
  if (!engine || engine === 'default') {
    return null; // Use CSS animations
  }

  switch (engine) {
    case 'framer-motion':
      return createFramerMotionProps(config);
    case 'react-spring':
      return createReactSpringProps(config);
    case 'gsap':
      return createGSAPProps(config);
    case 'motionone':
      return createMotionOneProps(config);
    case 'lottie':
      return createLottieProps(config);
    case 'animejs':
      return createAnimeProps(config);
    case 'react-transition-group':
      return createTransitionGroupProps(config);
    default:
      return null;
  }
};

// Hook for using animations with intersection observer
export const useAnimationTrigger = (
  config: AnimationConfig,
  ref: React.RefObject<HTMLElement | null>
) => {
  const { trigger = 'immediate', threshold = 0.2, once = true, hoverReset = false } = config;

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let played = false;

    const play = () => {
      // This would be implemented per engine
      console.log('Playing animation:', config);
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
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio >= threshold) {
              if (once && played) return;
              play();
              played = true;
            }
          });
        },
        { threshold: [threshold] }
      );
      io.observe(el);
      return () => io.disconnect();
    }

    if (trigger === 'immediate') {
      play();
    }
  }, [config, trigger, threshold, once, hoverReset]);
};