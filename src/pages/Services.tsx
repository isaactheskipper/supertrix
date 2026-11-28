import { services } from '../data/site';
import { usePageMotion } from '../hooks/usePageMotion';
import { PageHero } from '../components/PageHero';
import { Capabilities } from '../components/Capabilities';
import { Closing } from '../components/Closing';

export default function Services() {
  const ref = usePageMotion();

  return (
    <div ref={ref}>
      <PageHero
        eyebrow="Products & services"
        title={
          <>
            Every occasion, <em>perfectly planned.</em>
          </>
        }
        aside="Weddings, corporate events, social gatherings and public functions — professionally planned from start to finish. One team across planning, design, production and coordination."
        meta={['09 disciplines', 'Tailored to your vision']}
      />

      <Capabilities
        id="services-list"
        eyebrow="The disciplines"
        title={
          <>
            Built around <em>your day.</em>
          </>
        }
        description="Packages are customised to the event type, guest count, budget and venue. Select a discipline to read its full service detail and photographs."
      />

      <section className="studio-lead on-light" aria-labelledby="services-detail-title">
        <div className="wrap studio-lead__grid">
          <figure className="studio-lead__figure reveal-image">
            <img
              src="images/chapter-01.webp"
              alt="A long table set for a celebration beneath a marquee"
              loading="lazy"
              width="1600"
              height="1000"
            />
          </figure>
          <div className="studio-lead__body reveal">
            <span className="eyebrow">What is included</span>
            <h2 id="services-detail-title" style={{ marginTop: 22 }}>
              Planning packages shaped around you.
            </h2>
            <p>
              Depending on the type and size of your event, services may include event concept and
              design, planning and organisation, vendor coordination, venue coordination, budgeting,
              timelines, logistics, décor coordination and on-the-day management.
            </p>
            <p>
              We help establish a realistic budget based on your priorities, compare vendor options,
              monitor expenses and keep planning aligned with what you agreed. Changes are part of
              event planning — when something needs adjusting, we assess the options and find the
              best way forward.
            </p>
          </div>
        </div>
      </section>

      <section className="journal" aria-labelledby="services-index-title">
        <div className="wrap journal__grid">
          <div className="journal__intro">
            <span className="eyebrow reveal">Index</span>
            <h2 className="h2 reveal" id="services-index-title" style={{ marginTop: 22 }}>
              What we <em>cover.</em>
            </h2>
          </div>
          <div className="journal__list">
            {services.map((service) => (
              <div className="journal__row reveal" key={service.index}>
                <span className="journal__date num">{service.index}</span>
                <span>
                  <span className="journal__title">{service.title}</span>
                  <span className="journal__excerpt" style={{ display: 'block' }}>
                    {service.summary}
                  </span>
                </span>
                <span className="journal__date">{service.category}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Closing title={<>Tell us about <em>your event.</em></>} />
    </div>
  );
}
