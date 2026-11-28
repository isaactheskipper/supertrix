import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { ArrowUpRight } from '../components/Icons';

export default function NotFound() {
  return (
    <div>
      <PageHero
        eyebrow="404"
        title={
          <>
            This page has <em>moved on.</em>
          </>
        }
        aside="The moment you were looking for is no longer here. The work and the studio are still waiting."
        meta={['Return home', 'Or explore the work']}
      />
      <section className="closing on-light">
        <div className="wrap closing__inner">
          <h2 className="closing__title">
            Find your way <em>back.</em>
          </h2>
          <div className="closing__aside">
            <Link className="pill pill--light" to="/">
              Home
              <ArrowUpRight className="pill__arrow" />
            </Link>
            <Link className="pill pill--light" to="/work">
              View the work
              <ArrowUpRight className="pill__arrow" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
