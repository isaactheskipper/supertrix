import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { gallery } from '../data/site';
import { gsap, prefersReduced } from '../lib/motion';
import { ArrowLeft, ArrowRight, CloseIcon } from './Icons';

const categories = ['All', ...Array.from(new Set(gallery.map((item) => item.category)))];

type Props = { id?: string; limit?: number };

export function GalleryWall({ id = 'gallery', limit }: Props) {
  const [filter, setFilter] = useState('All');
  const [index, setIndex] = useState<number | null>(null);
  const scope = useRef<HTMLElement>(null);

  const items = useMemo(() => {
    const filtered = filter === 'All' ? gallery : gallery.filter((item) => item.category === filter);
    return limit ? filtered.slice(0, limit) : filtered;
  }, [filter, limit]);

  useEffect(() => setIndex(null), [filter]);

  // Reveals are bound to the current tiles. A category change replaces the
  // tiles, so the shared one-time page reveal cannot cover them — rebind here.
  useLayoutEffect(() => {
    const root = scope.current;
    if (!root || prefersReduced()) return;
    const tiles = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('.gallery__item'));
    if (!tiles.length) return;

    const context = gsap.context(() => {
      gsap.fromTo(
        tiles,
        { clipPath: 'inset(0 0 100% 0)' },
        {
          clipPath: 'inset(0 0 0% 0)',
          duration: 0.5,
          stagger: 0.04,
          ease: 'power3.out',
          overwrite: 'auto',
        },
      );
    }, root);
    return () => context.revert();
  }, [filter, items.length]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setIndex((current) => (current === null ? null : (current + 1) % items.length));
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setIndex((current) => (current === null ? null : (current - 1 + items.length) % items.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, items.length]);

  const current = index === null ? null : items[index];

  return (
    <section className="gallery on-light" id={id} ref={scope} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <div className="gallery__head">
          <div>
            <span className="eyebrow reveal">The archive</span>
            <h2 className="h2 reveal" id={`${id}-title`} style={{ marginTop: 22 }}>
              Moments, <em>kept.</em>
            </h2>
          </div>
          <div className="filters reveal" role="group" aria-label="Filter photographs">
            {categories.map((category) => (
              <button
                className="filter"
                type="button"
                key={category}
                aria-pressed={filter === category}
                onClick={() => setFilter(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {items.length ? (
          <div className="gallery__wall">
            {items.map((item, itemIndex) => (
              <figure className="gallery__item" key={item.src}>
                <button
                  className="gallery__button"
                  type="button"
                  onClick={() => setIndex(itemIndex)}
                  aria-label={`Open photograph: ${item.alt}`}
                >
                  <img src={item.src} alt={item.alt} loading="lazy" width="1100" height="1375" />
                  <span className="gallery__tag">{item.category}</span>
                </button>
              </figure>
            ))}
          </div>
        ) : (
          <p className="gallery__empty">No photographs in this category yet.</p>
        )}
      </div>

      <Dialog.Root open={current !== null} onOpenChange={(open) => !open && setIndex(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="lightbox__overlay" />
          <Dialog.Content className="lightbox__content" aria-describedby="lightbox-counter">
            <Dialog.Title className="sr-only">Photograph viewer</Dialog.Title>
            <div className="lightbox__stage">
              <Dialog.Close className="lightbox__close" aria-label="Close viewer">
                <CloseIcon width="20" height="20" />
              </Dialog.Close>
              {index !== null && items.length > 1 && (
                <>
                  <button
                    className="lightbox__nav lightbox__nav--prev"
                    type="button"
                    aria-label="Previous photograph"
                    onClick={() => setIndex((index - 1 + items.length) % items.length)}
                  >
                    <ArrowLeft width="20" height="20" />
                  </button>
                  <button
                    className="lightbox__nav lightbox__nav--next"
                    type="button"
                    aria-label="Next photograph"
                    onClick={() => setIndex((index + 1) % items.length)}
                  >
                    <ArrowRight width="20" height="20" />
                  </button>
                </>
              )}
              {current && (
                <img
                  className="lightbox__image"
                  src={current.src}
                  alt={current.alt}
                  key={current.src}
                />
              )}
            </div>
            <div className="lightbox__foot">
              <span id="lightbox-counter" aria-live="polite">
                {index !== null ? `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}` : ''}
              </span>
              <span>{current?.category}</span>
              <span>← → to browse · Esc to close</span>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
