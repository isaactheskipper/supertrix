import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isDesktop = () =>
  typeof window !== 'undefined' && window.matchMedia('(min-width: 901px)').matches;

/** Shared in-view reveal choreography, scoped to a page root. */
export function addReveals(root: HTMLElement | null) {
  if (!root || prefersReduced()) return;

  const text = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('.reveal'));
  if (text.length) {
    ScrollTrigger.batch(text, {
      start: 'top 88%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          autoAlpha: 1,
          y: 0,
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.09,
          overwrite: true,
        }),
    });
  }

  const images = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('.reveal-image'));
  images.forEach((el) => {
    gsap.fromTo(
      el,
      { clipPath: 'inset(0 0 100% 0)' },
      {
        clipPath: 'inset(0 0 0% 0)',
        duration: 1.15,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true },
      },
    );
  });
}

/** Refresh once every font and image has settled. */
export function refreshAfterLoad() {
  const refresh = () => ScrollTrigger.refresh();
  if (document.fonts?.ready) document.fonts.ready.then(refresh);
  window.addEventListener('load', refresh, { once: true });
  imagesLoaded().then(refresh);
}

function imagesLoaded() {
  const images = Array.from(document.querySelectorAll<HTMLImageElement>('img')).filter(
    (img) => !img.complete,
  );
  if (!images.length) return Promise.resolve();
  return Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          img.addEventListener('load', () => resolve(), { once: true });
          img.addEventListener('error', () => resolve(), { once: true });
        }),
    ),
  );
}
