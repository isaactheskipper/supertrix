import { Link } from 'react-router-dom';
import { ArrowUpRight } from './Icons';

type Props = {
  title?: React.ReactNode;
  label?: string;
};

export function Closing({
  title = (
    <>
      Let’s make it <em>happen.</em>
    </>
  ),
  label = 'Start a conversation',
}: Props) {
  return (
    <section className="closing on-light" aria-labelledby="closing-title">
      <span className="closing__ghost" aria-hidden="true">
        Supertrix
      </span>
      <div className="wrap closing__inner">
        <h2 className="closing__title reveal" id="closing-title">
          {title}
        </h2>
        <div className="closing__aside reveal">
          <p className="lede">
            Tell us what you are imagining. We’ll take it from there — from the first conversation to the
            final guest.
          </p>
          <Link className="pill pill--light" to="/contact">
            {label}
            <ArrowUpRight className="pill__arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}
