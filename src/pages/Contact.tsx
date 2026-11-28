import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { business, socials } from '../data/site';
import { usePageMotion } from '../hooks/usePageMotion';
import { PageHero } from '../components/PageHero';
import { ArrowUpRight } from '../components/Icons';

const eventTypes = [
  'Wedding or engagement',
  'Corporate event',
  'State or county function',
  'Birthday or gender reveal',
  'Graduation ceremony',
  'Funeral or memorial',
  'Sporting event',
  'Bespoke venue / shelter',
  'Something else',
];

export default function Contact() {
  const ref = usePageMotion();
  const [params] = useSearchParams();
  const interest = params.get('interest') ?? '';
  const interestMap: Record<string, string> = {
    'Weddings & Engagements': 'Wedding or engagement',
    'Event Planning': 'Something else',
    'Corporate Events': 'Corporate event',
    'State & County Functions': 'State or county function',
    'Birthdays & Gender Reveals': 'Birthday or gender reveal',
    'Graduation Ceremonies': 'Graduation ceremony',
    'Funerals & Memorials': 'Funeral or memorial',
    'Bespoke Structural Venues': 'Bespoke venue / shelter',
    'Sporting Events': 'Sporting event',
  };
  const matchedType = interestMap[interest] ?? '';
  const [name, setName] = useState('');
  const [eventType, setEventType] = useState(matchedType ?? '');
  const [date, setDate] = useState('');
  const [message, setMessage] = useState('');

  const composed = useMemo(() => {
    const lines = [
      'Hello Supertrix Events,',
      '',
      `I would like to enquire about: ${eventType || 'an upcoming event'}.`,
      name ? `My name is ${name}.` : '',
      date ? `Preferred date: ${date}.` : '',
      message ? `A little about the occasion: ${message}` : '',
      '',
      'Thank you.',
    ];
    return lines.filter(Boolean).join('\n');
  }, [name, eventType, date, message]);

  const whatsappHref = `https://wa.me/254711357025?text=${encodeURIComponent(composed)}`;
  const mailtoHref = `mailto:${business.email}?subject=${encodeURIComponent('Event enquiry')}&body=${encodeURIComponent(composed)}`;

  return (
    <div ref={ref}>
      <PageHero
        eyebrow="Get in touch"
        title={
          <>
            Let’s make it <em>happen.</em>
          </>
        }
        aside="Whether you're planning a wedding, corporate event, community gathering or private celebration, we'd love to hear your ideas."
        meta={['Kericho, Kenya', 'Reply by email or WhatsApp']}
      />

      <section className="contact-layout" aria-labelledby="contact-details-title">
        <div className="wrap contact-layout__grid">
          <div>
            <span className="eyebrow reveal">Reach us</span>
            <h2 className="h2 reveal" id="contact-details-title" style={{ marginTop: 22 }}>
              Start with a <em>conversation.</em>
            </h2>
            <div className="contact-details">
              <div className="contact-detail reveal">
                <span className="contact-detail__label">Email</span>
                <span className="contact-detail__value">
                  <a href={`mailto:${business.email}`}>{business.email}</a>
                </span>
              </div>
              <div className="contact-detail reveal">
                <span className="contact-detail__label">Telephone</span>
                <span className="contact-detail__value">
                  <a href={`tel:${business.phoneDial}`}>{business.phoneDisplay}</a>
                </span>
              </div>
              <div className="contact-detail reveal">
                <span className="contact-detail__label">WhatsApp</span>
                <span className="contact-detail__value">
                  <a href="https://wa.me/254711357025" target="_blank" rel="noreferrer">
                    Chat with the team
                  </a>
                </span>
              </div>
              <div className="contact-detail reveal">
                <span className="contact-detail__label">Office</span>
                <span className="contact-detail__value">{business.address}</span>
              </div>
            </div>
          </div>

          <form className="contact-form reveal" onSubmit={(event) => event.preventDefault()}>
            <div className="contact-form__head">
              <h2>Compose your enquiry</h2>
              <p className="form-note">
                This prepares a message in WhatsApp or your email app. Nothing is submitted from this
                page — you send it yourself.
              </p>
            </div>
            <div className="contact-form__fields">
              <div className="field">
                <label htmlFor="name">Your name</label>
                <input id="name" name="name" type="text" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </div>
              <div className="field">
                <label htmlFor="event-type">Type of event</label>
                <select id="event-type" name="event-type" value={eventType} onChange={(e) => setEventType(e.target.value)}>
                  <option value="">Select an occasion</option>
                  {eventTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="date">Preferred date (optional)</label>
                <input id="date" name="date" type="text" value={date} onChange={(e) => setDate(e.target.value)} placeholder="e.g. October 2027" />
              </div>
              <div className="field">
                <label htmlFor="message">Tell us about the occasion</label>
                <textarea id="message" name="message" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} />
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <a className="pill pill--dark" href={whatsappHref} target="_blank" rel="noreferrer">
                Send on WhatsApp
                <ArrowUpRight className="pill__arrow" />
              </a>
              <a className="pill pill--light" href={mailtoHref}>
                Use email instead
                <ArrowUpRight className="pill__arrow" />
              </a>
            </div>
            <p className="form-note">Your message: “{composed.replace(/\n/g, ' ')}”</p>
          </form>
        </div>
      </section>

      <section className="journal" aria-label="Social links">
        <div className="wrap journal__grid">
          <div className="journal__intro">
            <span className="eyebrow reveal">Follow along</span>
            <h2 className="h2 reveal" style={{ marginTop: 22 }}>
              Where we <em>share.</em>
            </h2>
          </div>
          <div className="journal__list">
            {socials.map((social) => (
              <a className="journal__row reveal" href={social.href} target="_blank" rel="noreferrer" key={social.label}>
                <span className="journal__date">Social</span>
                <span className="journal__title">{social.label}</span>
                <ArrowUpRight className="journal__arrow" />
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
