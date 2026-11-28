import { Link } from 'react-router-dom';
import { business, navLinks, socials } from '../data/site';
import { ArrowUpRight } from './Icons';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__grid">
        <div className="site-footer__title">
          <p>Until the</p>
          <p>
            <em>next moment.</em>
          </p>
        </div>
        <div className="site-footer__col">
          <h3>Explore</h3>
          <ul>
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="site-footer__col">
          <h3>Find us</h3>
          <ul>
            <li>
              <span>{business.address}</span>
            </li>
            <li>
              <a href={`mailto:${business.email}`}>{business.email}</a>
            </li>
            <li>
              <a href={`tel:${business.phoneDial}`}>{business.phoneDisplay}</a>
            </li>
            {socials.map((social) => (
              <li key={social.label}>
                <a href={social.href} target="_blank" rel="noreferrer">
                  {social.label} <ArrowUpRight width="11" height="11" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="site-footer__wordmark" aria-hidden="true">
        <span>SUPERTRIX</span>
      </div>
      <div className="site-footer__bottom">
        <span>© {new Date().getFullYear()} Supertrix Events. All rights reserved.</span>
        <span>Kericho · Kenya</span>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          Back to top ↑
        </button>
      </div>
    </footer>
  );
}
