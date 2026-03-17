import type { PageComponentProps } from "../navigation";

const topics = [
  "Budgeting Basics",
  "Credit Cards & Debt",
  "Emergency Funds",
  "Buying a Car",
  "Buying a Home",
  "Investing Basics",
];

export default function LearnPage({ navigate }: PageComponentProps) {
  return (
    <div className="page-stack">
      <section className="page-hero page-hero--compact">
        <div>
          <div className="eyebrow">Learn</div>
          <h1 className="section-title">Plain-English money guidance that can support the tools</h1>
          <p className="section-copy">
            This section is positioned to become your education hub for budgeting, debt, savings, and major purchase decisions.
          </p>
        </div>
        <div className="page-hero__actions">
          <button className="primary-button" onClick={() => navigate("tools")}>Browse tools</button>
          <button className="secondary-button" onClick={() => navigate("home")}>Back home</button>
        </div>
      </section>

      <section className="grid-section grid-section--three">
        {topics.map((topic) => (
          <article key={topic} className="info-card info-card--soft">
            <h3>{topic}</h3>
            <p>Placeholder topic card for future educational content and calculators that connect to the same subject.</p>
          </article>
        ))}
      </section>

      <section className="cta-banner cta-banner--light">
        <div>
          <div className="eyebrow eyebrow--dark">Best current path</div>
          <h2>Use Learn to support the product, not replace it.</h2>
          <p>People should be able to read a topic and immediately jump into the matching tool.</p>
        </div>
        <div className="cta-banner__actions">
          <button className="primary-button" onClick={() => navigate("budget")}>Open budget calculator</button>
        </div>
      </section>
    </div>
  );
}
