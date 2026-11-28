import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap, ScrollTrigger, prefersReduced } from '../lib/motion';

const sections = ['Opening', 'Approach', 'Capabilities', 'Selected work', 'The process', 'Gallery'];

export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (!bar.current || prefersReduced()) return;

    const ctx = gsap.context(() => {
      gsap.to(bar.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: 0.25 },
      });

      const items = rail.current?.querySelectorAll<HTMLElement>('.section-rail__item');
      if (!items?.length) return;
      const ids = ['top', 'approach', 'capabilities', 'work', 'process', 'gallery'];
      const lightSections = new Set(['approach', 'work', 'gallery']);
      items.forEach((item, index) => {
        const id = ids[index];
        const target = document.getElementById(id);
        if (!target) return;
        ScrollTrigger.create({
          trigger: target,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => {
            if (!self.isActive) return;
            items.forEach((other) => other.classList.remove('is-active'));
            item.classList.add('is-active');
            rail.current?.classList.toggle('on-light', lightSections.has(id));
          },
        });
      });
    });

    return () => ctx.revert();
  }, [pathname]);

  return (
    <>
      <div className="scroll-progress" aria-hidden="true">
        <div className="scroll-progress__bar" ref={bar} />
      </div>
      {pathname === '/' && (
        <div className="section-rail" ref={rail} aria-hidden="true">
          {sections.map((label, index) => (
            <div className={`section-rail__item${index === 0 ? ' is-active' : ''}`} key={label}>
              <span>{label}</span>
              <i className="section-rail__dot" />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
