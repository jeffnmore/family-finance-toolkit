import BudgetCalculator from "../calculator/BudgetCalculator";
import type { PageComponentProps } from "../navigation";

export default function BudgetToolPage({ navigate }: PageComponentProps) {
  return (
    <div className="page-stack">
      <section className="page-hero page-hero--compact">
        <div>
          <div className="eyebrow">Budget calculator</div>
          <h1 className="section-title">Your working budget lives here</h1>
          <p className="section-copy">
            The calculator below remains the main working tool. The surrounding site now gives it a stronger product feel and clearer navigation.
          </p>
        </div>
        <div className="page-hero__actions">
          <button className="secondary-button" onClick={() => navigate("tools")}>Back to tools</button>
          <button className="ghost-button" onClick={() => navigate("login")}>Login / Sign Up</button>
        </div>
      </section>

      <div className="calculator-frame">
        <BudgetCalculator />
      </div>
    </div>
  );
}
