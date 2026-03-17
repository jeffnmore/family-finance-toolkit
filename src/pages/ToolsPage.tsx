import type { PageComponentProps } from "../navigation";

const toolCards = [
  {
    title: "Budget Calculator",
    description: "Track spending, recurring expenses, savings, credit cards, and balances across pay periods.",
    action: "Open tool",
    page: "budget" as const,
    status: "Live now",
  },
  {
    title: "Mortgage Calculator",
    description: "Estimate monthly payment, interest paid, and total loan cost before you house hunt.",
    action: "View roadmap",
    page: "learn" as const,
    status: "Planned",
  },
  {
    title: "Auto Loan Calculator",
    description: "Compare down payment, term length, and APR to see the real cost of financing.",
    action: "View roadmap",
    page: "learn" as const,
    status: "Planned",
  },
  {
    title: "Investment Calculator",
    description: "Understand compounding and contribution habits for long-term family goals.",
    action: "View roadmap",
    page: "learn" as const,
    status: "Planned",
  },
];

export default function ToolsPage({ navigate }: PageComponentProps) {
  return (
    <div className="page-stack">
      <section className="page-hero page-hero--compact">
        <div>
          <div className="eyebrow">Tool directory</div>
          <h1 className="section-title">Practical calculators with clearer next steps</h1>
          <p className="section-copy">
            The toolkit is organized so users can quickly find the right money tool, understand what it does,
            and move directly into action.
          </p>
        </div>
        <div className="page-hero__actions">
          <button className="primary-button" onClick={() => navigate("budget")}>Open Budget Tool</button>
          <button className="secondary-button" onClick={() => navigate("home")}>Back to Home</button>
        </div>
      </section>

      <section className="grid-section grid-section--four">
        {toolCards.map((tool) => (
          <article key={tool.title} className="info-card">
            <span className="badge">{tool.status}</span>
            <h2>{tool.title}</h2>
            <p>{tool.description}</p>
            <button className="secondary-button" onClick={() => navigate(tool.page)}>{tool.action}</button>
          </article>
        ))}
      </section>

      <section className="cta-banner cta-banner--light">
        <div>
          <div className="eyebrow eyebrow--dark">Where to send users next</div>
          <h2>Budget is the current anchor product.</h2>
          <p>
            It gives the site a real utility today, while the other tools can grow around it in a clean, consistent layout.
          </p>
        </div>
        <div className="cta-banner__actions">
          <button className="primary-button" onClick={() => navigate("budget")}>Start budgeting</button>
          <button className="ghost-button" onClick={() => navigate("login")}>See account entry</button>
        </div>
      </section>
    </div>
  );
}
