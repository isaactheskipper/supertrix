import { useState } from 'react';
import { Link } from 'react-router-dom';
import { services } from '../data/site';
import { serviceSlugForTitle } from '../data/serviceDetails';
import { ArrowUpRight } from './Icons';

type Props = {
  id?: string;
  eyebrow?: string;
  title: React.ReactNode;
  description: string;
};

export function Capabilities({ id = 'capabilities', eyebrow = 'What we do', title, description }: Props) {
  const [active, setActive] = useState(0);

  return (
    <section className="capabilities" id={id} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <div className="capabilities__head">
          <span className="eyebrow">{eyebrow}</span>
          <div>
            <h2 className="h2 reveal" id={`${id}-title`}>
              {title}
            </h2>
            <p className="lede reveal" style={{ marginTop: 24 }}>
              {description}
            </p>
          </div>
        </div>

        <div className="capabilities__body">
          <ol className="cap-list">
            {services.map((service, index) => (
              <li className="cap-row reveal" key={service.index}>
                <Link
                  className="cap-row__link"
                  to={`/services/${serviceSlugForTitle(service.title)}`}
                  id={`service-${service.index}`}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                >
                  <span className="cap-row__num num">{service.index}</span>
                  <span className="cap-row__title">{service.title}</span>
                  <span className="cap-row__category">{service.category}</span>
                  <img className="cap-row__thumb" src={service.image} alt="" loading="lazy" />
                  <ArrowUpRight className="cap-row__arrow" />
                </Link>
              </li>
            ))}
          </ol>

          <div className="cap-preview" aria-hidden="true">
            {services.map((service, index) => (
              <img
                key={service.index}
                className={index === active ? 'is-active' : ''}
                src={service.image}
                alt=""
                loading="lazy"
              />
            ))}
            <span className="cap-preview__frame" />
          </div>
        </div>
      </div>
    </section>
  );
}
