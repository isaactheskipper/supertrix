import { useEffect, useRef } from 'react';
import { gsap, prefersReduced } from '../lib/motion';

type Props = {
  text: string;
  highlight?: string[];
  className?: string;
};

/** Editorial statement whose words fill with ink as it passes through the viewport. */
export function WordStatement({ text, highlight = [], className = '' }: Props) {
  const root = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!root.current || prefersReduced()) return;
    const words = root.current.querySelectorAll<HTMLElement>('.word--fill');
    if (!words.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { color: 'rgba(13, 13, 12, 0.4)' },
        {
          color: '#0d0d0c',
          ease: 'none',
          stagger: 0.35,
          scrollTrigger: {
            trigger: root.current,
            start: 'top 76%',
            end: 'bottom 58%',
            scrub: 0.4,
          },
        },
      );
    }, root);

    return () => ctx.revert();
  }, [text]);

  return (
    <p className={`manifesto__statement ${className}`} ref={root}>
      {text.split(' ').map((word, index) => {
        const accented = highlight.includes(word.replace(/[.,]/g, ''));
        return (
          <span
            className={`word${accented ? '' : ' word--fill'}`}
            key={`${word}-${index}`}
          >
            {accented ? <em>{word}</em> : word}{' '}
          </span>
        );
      })}
    </p>
  );
}
