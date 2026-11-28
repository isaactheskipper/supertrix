import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { projects } from '../data/site';
import { usePageMotion } from '../hooks/usePageMotion';
import { PageHero } from '../components/PageHero';
import { Closing } from '../components/Closing';
import { ArrowUpRight } from '../components/Icons';

export default function Work() {
  const ref = usePageMotion();
  const [filter, setFilter] = useState('All');
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(projects.map((project) => project.category)))],
    [],
  );
  const items = filter === 'All' ? projects : projects.filter((project) => project.category === filter);

  return (
    <div ref={ref} className="page-work">
      <PageHero
        eyebrow="Featured projects"
        title={
          <>
            Every event tells <em>a story.</em>
          </>
        }
        aside="A look at recent work — how ideas became occasions, and how each celebration carried its own place, palette and people."
        meta={['Selected projects', 'Weddings · Koito · Engagements']}
      />

      <section className="projects on-light" aria-labelledby="projects-title">
        <div className="wrap">
          <div className="work__head">
            <div>
              <span className="eyebrow reveal">The work</span>
              <h2 className="h2 reveal" id="projects-title" style={{ marginTop: 22 }}>
                Selected <em>projects.</em>
              </h2>
            </div>
            <div className="filters reveal" role="group" aria-label="Filter projects">
              {categories.map((category) => (
                <button
                  type="button"
                  className="filter"
                  key={category}
                  aria-pressed={filter === category}
                  onClick={() => setFilter(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="project-list">
            {items.map((project) => (
              <article className="project-item" id={project.id} key={project.id}>
                <div className="project-item__media reveal-image">
                  <img
                    src={project.image}
                    alt={`${project.title}, ${project.category} in ${project.place}`}
                    loading="lazy"
                    width="1000"
                    height="1250"
                  />
                </div>
                <div className="project-item__head">
                  <h3 className="project-item__title">{project.title}</h3>
                  <span className="project-item__cat">{project.category}</span>
                </div>
                <p className="project-item__summary">{project.summary}</p>
                <div className="project-item__meta" style={{ marginTop: 16, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--stone-dark)' }}>
                  {project.place} · {project.date}
                </div>
                <a
                  className="project-item__source"
                  href={project.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  Read the original project note <ArrowUpRight width="12" height="12" />
                </a>
              </article>
            ))}
          </div>

          <div className="work-next">
            <Link className="pill pill--light" to="/gallery">
              Explore the full gallery
              <ArrowUpRight className="pill__arrow" />
            </Link>
          </div>
        </div>
      </section>

      <Closing title={<>Your story, <em>next.</em></>} />
    </div>
  );
}
