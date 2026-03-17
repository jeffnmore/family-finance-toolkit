import type { PageComponentProps } from "../navigation";

export default function DisclaimerPage({ navigate }: PageComponentProps) {
  return (
    <div className="page-stack">
      <section className="page-hero page-hero--compact">
        <div>
          <div className="eyebrow">Disclaimer</div>
          <h1 className="section-title">Educational tools, not personal financial advice</h1>
          <p className="section-copy">
            The content, examples, and calculators on this site are for planning and educational use only.
          </p>
        </div>
        <div className="page-hero__actions">
          <button className="secondary-button" onClick={() => navigate("home")}>Back home</button>
        </div>
      </section>

      <section className="grid-section grid-section--two">
        <article className="info-card info-card--soft">
          <h2>What this site can do</h2>
          <p>
            Help users estimate scenarios, organize household spending, and think through common money decisions in a more structured way.
          </p>
        </article>

        <article className="info-card info-card--soft">
          <h2>What this site does not do</h2>
          <p>
            It does not replace advice from a qualified financial, legal, tax, or investment professional who understands a person’s full situation.
          </p>
        </article>
      </section>

      <section className="cta-banner cta-banner--light">
        <div>
          <div className="eyebrow eyebrow--dark">Use responsibly</div>
          <h2>Pair the calculator with good judgment.</h2>
          <p>For major decisions, review your numbers carefully and consult a professional when needed.</p>
        </div>
        <div className="cta-banner__actions">
          <button className="primary-button" onClick={() => navigate("budget")}>Open budget tool</button>
        </div>
      </section>
    </div>
  );
}
