import type { PageComponentProps } from "../navigation";

export default function AboutPage({ navigate }: PageComponentProps) {
  return (
    <div className="page-stack">
      <section className="page-hero page-hero--compact">
        <div>
          <div className="eyebrow">About</div>
          <h1 className="section-title">A family-friendly finance site built around useful tools</h1>
          <p className="section-copy">
            Family Finance Toolkit exists to make budgeting and day-to-day financial planning feel more approachable,
            more visual, and easier to return to.
          </p>
        </div>
      </section>

      <section className="grid-section grid-section--two">
        <article className="info-card info-card--soft">
          <h2>The goal</h2>
          <p>
            Give families a practical place to organize money decisions, learn the basics, and use tools that feel clear instead of intimidating.
          </p>
        </article>

        <article className="info-card info-card--soft">
          <h2>The direction</h2>
          <p>
            Keep the existing calculator working, improve the overall product feel, and prepare the front end for real user profiles and saved data.
          </p>
        </article>
      </section>

      <section className="cta-banner cta-banner--light">
        <div>
          <div className="eyebrow eyebrow--dark">Next logical actions</div>
          <h2>Try the product, then build the account system behind it.</h2>
          <p>
            The landing page and navigation can improve immediately. True account-based saving is the next platform step after that.
          </p>
        </div>
        <div className="cta-banner__actions">
          <button className="primary-button" onClick={() => navigate("budget")}>Use the budget tool</button>
          <button className="secondary-button" onClick={() => navigate("login")}>Open login page</button>
        </div>
      </section>
    </div>
  );
}
