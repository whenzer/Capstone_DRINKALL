import { useEffect, useState } from 'react';

const MOBILE_QUERY = '(max-width: 920px)';

export default function useIsMobile() {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia(MOBILE_QUERY).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    // matchMedia.addEventListener is not supported in all browsers, fallback
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange as any);
    } else if (typeof mq.addListener === 'function') {
      mq.addListener(onChange as any);
    }
    setIsMobile(mq.matches);
    return () => {
      if (typeof mq.removeEventListener === 'function') {
        mq.removeEventListener('change', onChange as any);
      } else if (typeof mq.removeListener === 'function') {
        mq.removeListener(onChange as any);
      }
    };
  }, []);

  return isMobile;
}
