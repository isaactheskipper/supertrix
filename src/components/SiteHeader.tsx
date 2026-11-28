import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { business, navLinks, socials } from '../data/site';
import { ArrowUpRight } from './Icons';

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <Link className="brand" to="/" aria-label={`${business.name}, home`}>
          <img
            className="brand__logo"
            src="brand/supertrix-logo-header.png"
            alt="Supertrix Events"
            width="699"
            height="144"
          />
        </Link>

        <nav className="nav" aria-label="Primary">
          {navLinks.map((link) => (
            <NavLink key={link.to} className="nav__link" to={link.to}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <Link className="pill pill--solid" to="/contact">
          Enquire
          <ArrowUpRight className="pill__arrow" />
        </Link>

        <button
          className="menu-button"
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="menu-button__bars" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </header>

      <nav
        id="mobile-navigation"
        className={`mobile-nav${open ? ' is-open' : ''}`}
        aria-label="Mobile"
        aria-hidden={!open}
      >
        <ol className="mobile-nav__list">
          {navLinks.map((link, index) => (
            <li key={link.to}>
              <NavLink className="mobile-nav__link" to={link.to} tabIndex={open ? 0 : -1}>
                <span className="num">0{index + 1}</span>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ol>
        <div className="mobile-nav__foot">
          <a href={`mailto:${business.email}`}>{business.email}</a>
          <div className="filters">
            {socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="filter"
                tabIndex={open ? 0 : -1}
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>
      </nav>
    </>
  );
}
