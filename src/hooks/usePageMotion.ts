import { useLayoutEffect, useRef } from 'react';
import { addReveals, gsap } from '../lib/motion';

/** Applies the shared scoped reveal choreography to an inner page. */
export function usePageMotion<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    if (!ref.current) return;
    const scope = ref.current;
    const ctx = gsap.context(() => addReveals(scope), scope);
    return () => ctx.revert();
  }, []);

  return ref;
}
