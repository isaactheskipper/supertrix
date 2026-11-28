import { business, chapters, clientNote, journal } from '../data/site';
import { usePageMotion } from '../hooks/usePageMotion';
import { PageHero } from '../components/PageHero';
import { Closing } from '../components/Closing';
import { ArrowUpRight, StarMark } from '../components/Icons';

export default function Studio() {
  const ref = usePageMotion();

  return (
    <div ref={ref}>
      <PageHero
        eyebrow="The studio"
        title={
          <>
            Care is the <em>whole craft.</em>
          </>
        }
        aside="Every event is an opportunity to create lasting memories, celebrate meaningful milestones, and bring people together. That belief shapes how we work, from the first conversation onwards."
        meta={['Kericho, Kenya', 'Weddings · Corporate · Public']}
      />

      <section className="studio-lead on-light">
        <div className="wrap studio-lead__grid">
          <figure className="studio-lead__figure reveal-image">
            <img
              src="images/studio-portrait.webp"
              alt="Johnmark Odhiambo, Founder and Director of Supertrix Events"
              loading="lazy"
              width="1000"
              height="1250"
            />
          </figure>
          <div className="studio-lead__body reveal">
            <h2>A personal approach to occasions that matter.</h2>
            <p>
              At {business.name}, we are passionate about transforming ideas into unforgettable
              experiences through thoughtful planning, creative design and flawless execution. We
              plan and coordinate weddings, corporate events, conferences, political events, sports
              and community events, birthdays, anniversaries, graduations, baby showers, funerals and
              memorial services.
            </p>
            <p>
              Whether it is an intimate family occasion or a large-scale public event, our team is
              committed to a seamless experience from concept to completion. We listen first, then
              shape a plan around your vision, preferences and budget.
            </p>
            <p>
              From venue selection and décor to logistics, entertainment, catering and on-site
              coordination, we manage every detail so you can be present for the occasion itself.
            </p>
          </div>
        </div>
      </section>

      <section className="quote-block" aria-label="Client note">
        <div className="wrap quote-block__inner">
          <span className="eyebrow reveal">In their words</span>
          <blockquote className="reveal">“{clientNote.quote}”</blockquote>
          <cite className="reveal">
            {clientNote.author} — {clientNote.role}
          </cite>
        </div>
      </section>

      <section className="journal" aria-labelledby="studio-process-title">
        <div className="wrap journal__grid">
          <div className="journal__intro">
            <span className="eyebrow reveal">The method</span>
            <h2 className="h2 reveal" id="studio-process-title" style={{ marginTop: 22 }}>
              How it <em>unfolds.</em>
            </h2>
            <p className="lede reveal">
              Our published five-step process, from the first idea to the memory that stays.
            </p>
          </div>
          <div className="journal__list">
            {chapters.map((chapter) => (
              <div className="journal__row reveal" key={chapter.number}>
                <span className="journal__date num">{chapter.number} — 05</span>
                <span>
                  <span className="journal__title">{chapter.verb}</span>
                  <span className="journal__excerpt" style={{ display: 'block' }}>
                    {chapter.copy}
                  </span>
                </span>
                <StarMark className="journal__arrow" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="journal" style={{ background: 'var(--ink-2)' }} aria-labelledby="studio-news-title">
        <div className="wrap journal__grid">
          <div className="journal__intro">
            <span className="eyebrow reveal">Beyond the events</span>
            <h2 className="h2 reveal" id="studio-news-title" style={{ marginTop: 22 }}>
              Recent <em>notes.</em>
            </h2>
          </div>
          <div className="journal__list">
            {journal.map((entry) => (
              <a className="journal__row reveal" href={entry.href} target="_blank" rel="noreferrer" key={entry.href}>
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

      <Closing title={<>Bring us your <em>idea.</em></>} />
    </div>
  );
}
