import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { business, chapters, journal, projects } from '../data/site';
import { addReveals, gsap, prefersReduced, ScrollTrigger } from '../lib/motion';
import { ArrowUpRight } from '../components/Icons';
import { Capabilities } from '../components/Capabilities';
import { GalleryWall } from '../components/GalleryWall';
import { WordStatement } from '../components/WordStatement';
import { Closing } from '../components/Closing';

ScrollTrigger.config({ ignoreMobileResize: true });

export default function Home() {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scope = root.current;
    if (!scope) return;

    const ctx = gsap.context(() => {
      addReveals(scope);
      if (prefersReduced()) return;

      const mm = gsap.matchMedia();

      // Opening: masked lines, then supporting detail. The hero photograph is
      // revealed on load only on desktop; on phones it belongs to the scroll sequence.
      const opening = gsap.timeline({ defaults: { ease: 'power3.out' } });
      opening
        .fromTo(
          '.hero__title .line > span',
          { yPercent: 110, y: 0 },
          { yPercent: 0, y: 0, duration: 1.05, stagger: 0.13 },
          0.2,
        )
        .fromTo(
          '.hero__fade',
          { autoAlpha: 0, y: 20 },
          { autoAlpha: 1, y: 0, duration: 0.85, stagger: 0.09 },
          0.55,
        );

      mm.add('(min-width: 621px) and (prefers-reduced-motion: no-preference)', () => {
        const image = scope.querySelector<HTMLElement>('.hero__image');
        if (!image) return;
        gsap.fromTo(
          image,
          { clipPath: 'inset(100% 0 0 0)', scale: 1.07 },
          { clipPath: 'inset(0% 0 0 0)', scale: 1, duration: 1.35, ease: 'power3.out' },
        );
      });

      // Phone-only magazine-cover transition: the actual hero composition sticks,
      // the existing hero image reveals beneath it, then the copy releases and exits.
      mm.add('(max-width: 620px) and (prefers-reduced-motion: no-preference)', () => {
        const hero = scope.querySelector<HTMLElement>('.hero');
        const copy = scope.querySelector<HTMLElement>('.hero__copy');
        const image = scope.querySelector<HTMLElement>('.hero__image');
        if (!hero || !copy || !image) return;

        gsap.set(image, { clipPath: 'inset(100% 0 0 0)', scale: 1.04 });
        const transition = gsap.timeline({
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: () => `+=${window.innerHeight}`,
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });
        transition
          .fromTo(
            image,
            { clipPath: 'inset(100% 0 0 0)', scale: 1.04 },
            { clipPath: 'inset(0% 0 0 0)', scale: 1, duration: 1, ease: 'none' },
            0.32,
          )
          .to(copy, { y: -38, autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, 0.66);

        return () => {
          gsap.set(image, { clearProps: 'clipPath,transform' });
          gsap.set(copy, { clearProps: 'all' });
        };
      });

      gsap.to('.hero__media-inner', {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      });

      // Signature: one pinned chapter sequence on desktop, quiet stacked chapters on touch.
      mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
        const scenes = gsap.utils.toArray<HTMLElement>('.chapter', scope);
        if (scenes.length < 2) return;
        const ticks = gsap.utils.toArray<HTMLElement>('.story__rail-tick', scope);
        const label = scope.querySelector<HTMLElement>('.story__rail-label');
        let currentIndex = 0;

        const timeline = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: {
            trigger: '.story__stage',
            start: 'top top',
            end: () => `+=${window.innerHeight * (scenes.length - 1) * 1.05}`,
            pin: '.story__stage',
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const next = Math.min(scenes.length - 1, Math.round(self.progress * (scenes.length - 1)));
              if (next === currentIndex) return;
              currentIndex = next;
              ticks.forEach((tick, i) => tick.classList.toggle('is-active', i === next));
              if (label) label.textContent = `${String(next + 1).padStart(2, '0')} / ${String(scenes.length).padStart(2, '0')}`;
            },
          },
        });

        scenes.forEach((scene, index) => {
          if (index === 0) return;
          const previous = scenes[index - 1];
          const at = index - 1;
          const image = scene.querySelector<HTMLElement>('.chapter__media img');
          const text = scene.querySelectorAll<HTMLElement>('.chapter__text > *');

          timeline
            .to(previous, { autoAlpha: 0, yPercent: -5, duration: 0.55 }, at)
            .fromTo(scene, { autoAlpha: 0, yPercent: 5 }, { autoAlpha: 1, yPercent: 0, duration: 0.55 }, at)
            .fromTo(image, { scale: 1.1 }, { scale: 1, duration: 1, ease: 'none' }, at)
            .fromTo(
              text,
              { autoAlpha: 0, y: 26 },
              { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.07, ease: 'power2.out' },
              at + 0.12,
            );
        });
      });

      // Phones: the five steps stack as sticky editorial panels. Each step
      // reveals its copy, drifts its photograph and becomes the active marker.
      mm.add('(max-width: 620px) and (prefers-reduced-motion: no-preference)', () => {
        const scenes = gsap.utils.toArray<HTMLElement>('.chapter', scope);
        scenes.forEach((scene) => {
          const text = scene.querySelectorAll<HTMLElement>('.chapter__text > *');
          const image = scene.querySelector<HTMLElement>('.chapter__media img');

          if (text.length) {
            gsap.fromTo(
              text,
              { autoAlpha: 0, y: 24 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.6,
                stagger: 0.08,
                ease: 'power2.out',
                scrollTrigger: { trigger: scene, start: 'top 65%', once: true },
              },
            );
          }
          if (image) {
            gsap.fromTo(
              image,
              { scale: 1.08 },
              {
                scale: 1,
                ease: 'none',
                scrollTrigger: { trigger: scene, start: 'top bottom', end: 'top 20%', scrub: true },
              },
            );
          }
          ScrollTrigger.create({
            trigger: scene,
            start: 'top 55%',
            end: 'bottom 55%',
            onEnter: () => {
              scenes.forEach((item) => item.classList.remove('is-active'));
              scene.classList.add('is-active');
            },
            onEnterBack: () => {
              scenes.forEach((item) => item.classList.remove('is-active'));
              scene.classList.add('is-active');
            },
          });
        });
      });
    }, scope);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={root}>
      <section className="hero" id="top" aria-labelledby="hero-title">
        <div className="hero__copy">
          <div className="hero__top">
            <span className="eyebrow hero__fade">Event production &amp; design</span>
            <span className="hero__index num hero__fade">01 / 06</span>
          </div>

          <div className="hero__bottom">
            <h1 className="display hero__title" id="hero-title">
              <span className="line"><span>We create</span></span>
              <span className="line"><span><em>precious</em></span></span>
              <span className="line"><span>memories.</span></span>
            </h1>
            <p className="lede hero__sub hero__fade">
              {business.name} plans and produces weddings, corporate functions, state occasions and
              private celebrations — from the first idea to the final guest.
            </p>
            <div className="hero__actions hero__fade">
              <Link className="pill pill--solid" to="/contact">
                Start a conversation
                <ArrowUpRight className="pill__arrow" />
              </Link>
              <Link className="pill pill--ghost" to="/work">
                View the work
                <ArrowUpRight className="pill__arrow" />
              </Link>
            </div>
          </div>

          <span className="hero__scroll hero__fade" aria-hidden="true">
            <i />
            Scroll to explore
          </span>
        </div>

        <div className="hero__media">
          <div className="hero__media-inner">
            <img
              className="hero__image"
              src="images/hero.webp"
              srcSet="images/hero-sm.webp 720w, images/hero.webp 1200w"
              sizes="(max-width: 900px) 100vw, 54vw"
              alt="A couple walking together through a celebration, surrounded by guests"
              width="1200"
              height="1600"
              fetchPriority="high"
            />
          </div>
          <span className="hero__vertical">Kericho · Kenya — Since every moment matters</span>
          <span className="hero__plate hero__fade">A studio for occasions</span>
        </div>
      </section>

      <section className="manifesto on-light" id="approach" aria-labelledby="approach-title">
        <div className="wrap manifesto__grid">
          <div className="manifesto__aside">
            <span className="eyebrow reveal">Our approach</span>
            <p className="reveal">
              Rooted in Kericho. Built on care. Every occasion is treated as its own story, never a
              template.
            </p>
            <span className="section-index reveal">02 — The idea</span>
          </div>

          <div>
            <h2 className="sr-only" id="approach-title">
              Our approach
            </h2>
            <WordStatement
              text="Every event is an opportunity to create lasting memories, celebrate meaningful milestones, and bring people together."
              highlight={['memories', 'together']}
            />
            <div className="manifesto__lower">
              <figure className="manifesto__figure reveal-image">
                <img
                  src="images/intro.webp"
                  srcSet="images/intro-sm.webp 720w, images/intro.webp 1200w"
                  sizes="(max-width: 620px) 100vw, 32vw"
                  alt="A couple at the centre of a beautifully styled celebration"
                  loading="lazy"
                  width="1200"
                  height="1500"
                />
              </figure>
              <div className="manifesto__copy reveal">
                <h3>Thoughtful planning. Creative design. Flawless execution.</h3>
                <p>
                  We take the time to understand your vision, preferences and budget, ensuring every
                  element reflects your unique style and objectives. From venue selection and décor to
                  logistics, entertainment, catering and on-site coordination, we manage the details so
                  you can focus on enjoying the occasion.
                </p>
                <p>
                  No event is too big or too small — flexible solutions tailored to different budgets
                  without compromising on quality or creativity.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Capabilities
        eyebrow="Capabilities"
        title={
          <>
            One partner, <em>every detail.</em>
          </>
        }
        description="Planning, design, production and on-the-day coordination for occasions of every scale. Choose a discipline to begin a conversation."
      />

      <section className="work on-light" id="work" aria-labelledby="work-title">
        <div className="wrap">
          <div className="work__head">
            <div>
              <span className="eyebrow reveal">Selected work</span>
              <h2 className="h2 reveal" id="work-title" style={{ marginTop: 22 }}>
                Stories we’ve <em>staged.</em>
              </h2>
            </div>
            <p className="lede reveal">
              A small selection of recent celebrations — each with its own place, palette and people.
            </p>
          </div>

          <div className="work__grid">
            {projects.map((project, index) => (
              <article className="work-card" key={project.id}>
                <Link className="work-card__link" to={`/work#${project.id}`}>
                  <div className="work-card__media reveal-image">
                    <img
                      src={project.image}
                      alt={`${project.title}, ${project.category}`}
                      loading="lazy"
                      width="1000"
                      height="1250"
                    />
                    <span className="work-card__num num">0{index + 1}</span>
                  </div>
                  <div className="work-card__meta">
                    <h3 className="work-card__title">{project.title}</h3>
                    <span className="work-card__place">
                      {project.place} · {project.date}
                    </span>
                  </div>
                  <p className="work-card__summary reveal">{project.summary}</p>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="story" id="process" aria-labelledby="story-title">
        <div className="wrap story__intro">
          <div className="story__intro-grid">
            <span className="eyebrow reveal">How we work</span>
            <div>
              <h2 className="h2 reveal" id="story-title">
                Five steps, <em>one celebration.</em>
              </h2>
              <p className="lede reveal" style={{ marginTop: 22 }}>
                From your first consultation to the final celebration, our published planning process
                keeps every detail in view.
              </p>
            </div>
          </div>
        </div>

        <div className="story__stage">
          {chapters.map((chapter) => (
            <article className="chapter" key={chapter.number}>
              <div className="chapter__media">
                <img src={chapter.image} alt={chapter.title} loading="lazy" />
              </div>
              <div className="chapter__text">
                <span className="chapter__number num">{chapter.number}</span>
                <h3 className="chapter__verb">{chapter.verb}</h3>
                <p className="chapter__copy">{chapter.copy}</p>
                <div className="chapter__rule" />
              </div>
            </article>
          ))}
          <div className="story__rail" aria-hidden="true">
            <span className="story__rail-label num">01 / 05</span>
            <div className="story__rail-track">
              {chapters.map((chapter, index) => (
                <i key={chapter.number} className={`story__rail-tick${index === 0 ? ' is-active' : ''}`} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <GalleryWall id="gallery" limit={8} />

      <section className="journal" aria-labelledby="journal-title">
        <div className="wrap journal__grid">
          <div className="journal__intro">
            <span className="eyebrow reveal">From the studio</span>
            <h2 className="h2 reveal" id="journal-title" style={{ marginTop: 22 }}>
              Notes &amp; <em>news.</em>
            </h2>
            <p className="lede reveal">
              Partnerships, conversations and community work from the team behind the celebrations.
            </p>
          </div>
          <div className="journal__list">
            {journal.map((entry) => (
              <a
                className="journal__row reveal"
                key={entry.href}
                href={entry.href}
                target="_blank"
                rel="noreferrer"
              >
                <span className="journal__date">{entry.date}</span>
                <span>
                  <span className="journal__title">{entry.title}</span>
                  <span className="journal__excerpt" style={{ display: 'block' }}>
                    {entry.excerpt}
                  </span>
                </span>
                <ArrowUpRight className="journal__arrow" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <Closing />
    </div>
  );
}
