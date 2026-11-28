import { Link, useParams } from 'react-router-dom';
import { serviceBySlug, serviceDetails } from '../data/serviceDetails';
import { usePageMotion } from '../hooks/usePageMotion';
import { ArrowUpRight } from '../components/Icons';
import NotFound from './NotFound';

export default function ServiceDetail() {
  const ref = usePageMotion();
  const { slug } = useParams();
  const detail = serviceBySlug(slug);

  if (!detail) return <NotFound />;

  const index = serviceDetails.findIndex((item) => item.slug === detail.slug) + 1;
  const others = serviceDetails.filter((item) => item.slug !== detail.slug);

  return (
    <div ref={ref} className="service-detail">
      <section className="service-hero">
        <div className="wrap service-hero__head">
          <div>
            <span className="eyebrow">
              Service {String(index).padStart(2, '0')} / {String(serviceDetails.length).padStart(2, '0')}
            </span>
            <h1 className="display service-hero__title">{detail.title}</h1>
          </div>
          <p className="lede">{detail.lead}</p>
        </div>
        <div className="wrap">
          <figure className="service-hero__figure reveal-image">
            <img
              src={detail.hero}
              alt={`${detail.title} by Supertrix Events`}
              width="1600"
              height="1000"
              fetchPriority="high"
            />
          </figure>
        </div>
      </section>

      <section className="service-intro on-light">
        <div className="wrap service-intro__grid">
          <aside>
            <span className="eyebrow reveal">About this service</span>
            <p className="reveal">Verified from the company’s own service page.</p>
          </aside>
          <div className="service-intro__body">
            {detail.paragraphs.map((paragraph, paragraphIndex) => (
              <p className={`service-intro__paragraph${paragraphIndex === 0 ? ' is-lead reveal' : ' reveal'}`} key={paragraphIndex}>
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      {detail.chapters && (
        <section className="service-chapters">
          <div className="wrap service-chapters__grid">
            <span className="eyebrow reveal">How it works</span>
            <div className="service-chapters__list">
              {detail.chapters.map((chapter, chapterIndex) => (
                <article className="service-chapter reveal" key={chapter.title}>
                  <span className="section-index num">{String(chapterIndex + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{chapter.title}</h3>
                    <p>{chapter.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="service-offerings on-light">
        <div className="wrap">
          <div className="service-offerings__head">
            <div>
              <span className="eyebrow reveal">What this covers</span>
              <h2 className="h2 reveal" style={{ marginTop: 22 }}>
                The <em>details.</em>
              </h2>
            </div>
            <p className="lede reveal">
              A clear view of what Supertrix Events describes for this service, without added promises.
            </p>
          </div>
          <ol className="service-offerings__list">
            {detail.offerings.map((offering, offeringIndex) => (
              <li className="service-offering reveal" key={offering}>
                <span className="num">{String(offeringIndex + 1).padStart(2, '0')}</span>
                <span>{offering}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="service-gallery on-light" aria-label={`${detail.title} photographs`}>
        <div className="wrap service-gallery__grid">
          {detail.gallery.map((image, imageIndex) => (
            <figure className="service-gallery__item reveal-image" key={image}>
              <img
                src={image}
                alt={`${detail.title} — photograph ${imageIndex + 1}`}
                loading="lazy"
                width="1000"
                height="1250"
              />
            </figure>
          ))}
        </div>
      </section>

      <section className="service-related">
        <div className="wrap service-related__grid">
          <div>
            <span className="eyebrow reveal">Continue exploring</span>
            <h2 className="h2 reveal" style={{ marginTop: 22 }}>
              Other <em>disciplines.</em>
            </h2>
          </div>
          <nav className="service-related__list" aria-label="Other services">
            {others.map((item) => (
              <Link className="service-related__link reveal" to={`/services/${item.slug}`} key={item.slug}>
                <span>{item.title}</span>
                <ArrowUpRight width="18" height="18" />
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className="service-cta on-light">
        <div className="wrap service-cta__inner">
          <h2 className="closing__title reveal">
            Enquire about <em>this service.</em>
          </h2>
          <div className="service-cta__aside reveal">
            <p className="lede">
              Tell us what you are planning and our team will help you shape the details.
            </p>
            <Link
              className="pill pill--light"
              to={`/contact?interest=${encodeURIComponent(detail.interest)}`}
            >
              Start an enquiry
              <ArrowUpRight className="pill__arrow" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
