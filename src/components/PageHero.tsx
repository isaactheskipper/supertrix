type Props = {
  eyebrow: string;
  title: React.ReactNode;
  aside: string;
  meta: string[];
};

export function PageHero({ eyebrow, title, aside, meta }: Props) {
  return (
    <section className="page-hero" aria-labelledby="page-title">
      <div className="wrap page-hero__grid">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="display page-hero__title" id="page-title" style={{ marginTop: 30 }}>
            {title}
          </h1>
        </div>
        <div className="page-hero__aside">
          <p className="lede">{aside}</p>
          <div className="page-hero__meta">
            {meta.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
