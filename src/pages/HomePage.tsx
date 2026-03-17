import type { PageComponentProps } from "../navigation";

function FamilyIllustration() {
  return (
    <div className="family-visual">
      <svg viewBox="0 0 640 520" role="img" aria-label="Illustration of a family planning finances together">
        <defs>
          <linearGradient id="cardGlow" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#eef6ff" />
            <stop offset="100%" stopColor="#d9ecff" />
          </linearGradient>
          <linearGradient id="sunset" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#f8fbff" />
            <stop offset="100%" stopColor="#edf5ff" />
          </linearGradient>
        </defs>

        <rect x="22" y="22" width="596" height="476" rx="36" fill="url(#sunset)" />
        <circle cx="514" cy="124" r="62" fill="#dbeafe" />
        <circle cx="136" cy="118" r="44" fill="#e0f2fe" />
        <circle cx="198" cy="98" r="26" fill="#bfdbfe" />

        <rect x="58" y="324" width="526" height="120" rx="24" fill="#d7e9ff" />
        <rect x="84" y="84" width="212" height="138" rx="24" fill="url(#cardGlow)" stroke="#bfdbfe" />
        <rect x="110" y="116" width="92" height="14" rx="7" fill="#93c5fd" />
        <rect x="110" y="144" width="132" height="12" rx="6" fill="#cbd5e1" />
        <rect x="110" y="168" width="108" height="12" rx="6" fill="#dbeafe" />
        <rect x="110" y="194" width="150" height="10" rx="5" fill="#e2e8f0" />

        <rect x="350" y="82" width="210" height="152" rx="26" fill="#ffffff" stroke="#dbeafe" />
        <rect x="378" y="112" width="56" height="78" rx="14" fill="#eff6ff" />
        <rect x="444" y="128" width="86" height="12" rx="6" fill="#93c5fd" />
        <rect x="444" y="154" width="68" height="12" rx="6" fill="#cbd5e1" />
        <rect x="444" y="180" width="54" height="12" rx="6" fill="#dbeafe" />
        <path d="M404 178c20-12 28-46 28-46s17 28 36 34c18 6 40-2 40-2s-8 31-32 43c-28 15-72 2-72 2v-31Z" fill="#60a5fa" opacity="0.95" />

        <g transform="translate(132 232)">
          <circle cx="88" cy="70" r="42" fill="#f0b58f" />
          <rect x="44" y="112" width="92" height="104" rx="26" fill="#1d4ed8" />
          <path d="M48 70c0-39 27-62 55-62 38 0 54 27 54 60-18-17-38-21-58-21-20 0-35 8-51 23Z" fill="#0f172a" />
          <rect x="18" y="156" width="52" height="112" rx="24" fill="#1d4ed8" transform="rotate(10 18 156)" />
          <rect x="112" y="152" width="52" height="118" rx="24" fill="#1d4ed8" transform="rotate(-10 112 152)" />
          <rect x="50" y="206" width="24" height="126" rx="12" fill="#0f172a" />
          <rect x="102" y="206" width="24" height="126" rx="12" fill="#0f172a" />
        </g>

        <g transform="translate(262 274)">
          <circle cx="72" cy="48" r="34" fill="#f0b58f" />
          <rect x="38" y="84" width="70" height="82" rx="22" fill="#22c55e" />
          <path d="M38 51c3-29 23-46 46-46 26 0 43 19 43 45-13-11-28-15-45-15-18 0-31 5-44 16Z" fill="#7c2d12" />
          <rect x="42" y="164" width="18" height="92" rx="9" fill="#0f172a" />
          <rect x="84" y="164" width="18" height="92" rx="9" fill="#0f172a" />
        </g>

        <g transform="translate(372 252)">
          <circle cx="84" cy="66" r="40" fill="#f4c7a1" />
          <rect x="40" y="108" width="92" height="110" rx="26" fill="#f97316" />
          <path d="M44 66c0-34 23-56 52-56 33 0 48 24 48 56-18-13-34-20-52-20-20 0-34 8-48 20Z" fill="#111827" />
          <rect x="36" y="166" width="26" height="118" rx="13" fill="#0f172a" transform="rotate(8 36 166)" />
          <rect x="110" y="166" width="26" height="118" rx="13" fill="#0f172a" transform="rotate(-8 110 166)" />
        </g>

        <g transform="translate(480 290)">
          <circle cx="44" cy="30" r="24" fill="#f3c3a0" />
          <rect x="18" y="56" width="54" height="62" rx="18" fill="#8b5cf6" />
          <path d="M22 26c3-19 16-28 30-28 18 0 28 12 28 29-8-6-18-10-29-10-10 0-20 3-29 9Z" fill="#7c3aed" />
          <rect x="24" y="110" width="14" height="66" rx="7" fill="#0f172a" />
          <rect x="52" y="110" width="14" height="66" rx="7" fill="#0f172a" />
        </g>
      </svg>
    </div>
  );
}

const featuredTools = [
  {
    title: "Budget Calculator",
    description: "Track pay periods, spending, savings, allowance, and cards in one place.",
    badge: "Available now",
  },
  {
    title: "Mortgage Planner",
    description: "Preview monthly payments, payoff timelines, and the real cost of borrowing.",
    badge: "Coming next",
  },
  {
    title: "Auto Loan Compare",
    description: "See how term length, down payment, and rate change the full price of a vehicle.",
    badge: "Planned",
  },
  {
    title: "Investment Growth",
    description: "Visualize compound growth for long-term savings goals and family milestones.",
    badge: "Planned",
  },
];

export default function HomePage({ navigate }: PageComponentProps) {
  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div className="hero-panel__content">
          <div className="eyebrow">Modern money tools for real families</div>
          <h1 className="hero-title">Build a family money system that feels calm, clear, and actually usable.</h1>
          <p className="hero-copy">
            Family Finance Toolkit is designed to help households organize budgets, spot spending patterns,
            and make better decisions without needing a finance degree. Friendly visuals, practical tools,
            and plain-English guidance make it easier to stay on top of everyday money.
          </p>

          <div className="hero-actions">
            <button className="primary-button" onClick={() => navigate("budget")}>Open Budget Calculator</button>
            <button className="secondary-button" onClick={() => navigate("tools")}>Browse All Tools</button>
            <button className="ghost-button ghost-button--light" onClick={() => navigate("login")}>Create Account</button>
          </div>

          <div className="hero-callouts">
            <div className="stat-pill">
              <span className="stat-pill__value">Local save now</span>
              <span className="stat-pill__label">Your budget stays on this device</span>
            </div>
            <div className="stat-pill">
              <span className="stat-pill__value">Account-ready</span>
              <span className="stat-pill__label">Login flow scaffolded for cloud profiles</span>
            </div>
            <div className="stat-pill">
              <span className="stat-pill__value">Family-first</span>
              <span className="stat-pill__label">Built for real household decisions</span>
            </div>
          </div>
        </div>

        <FamilyIllustration />
      </section>

      <section className="grid-section grid-section--three">
        <article className="info-card info-card--soft">
          <div className="info-card__eyebrow">Why this site exists</div>
          <h2>Most people learn money lessons after they get expensive.</h2>
          <p>
            This toolkit is meant to close that gap with practical calculators, approachable explanations,
            and a layout that feels less like a spreadsheet and more like a helpful dashboard.
          </p>
        </article>

        <article className="info-card info-card--soft">
          <div className="info-card__eyebrow">What improves next</div>
          <h2>Profiles and cloud saving</h2>
          <p>
            The current calculator already saves locally in your browser. The new login area creates the page
            structure needed for true user accounts later, so budgets can be tied to individual profiles.
          </p>
        </article>

        <article className="info-card info-card--soft">
          <div className="info-card__eyebrow">Quick start</div>
          <h2>Get value in under five minutes</h2>
          <p>
            Open the budget tool, load a pay period, add income and expenses, and start seeing where the money
            is really going. No complicated setup required.
          </p>
        </article>
      </section>

      <section className="section-header-row">
        <div>
          <div className="eyebrow eyebrow--dark">Featured tools</div>
          <h2 className="section-title">A friendlier front door to your finance tools</h2>
        </div>
        <button className="secondary-button" onClick={() => navigate("tools")}>View tool directory</button>
      </section>

      <section className="grid-section grid-section--four">
        {featuredTools.map((tool) => (
          <article key={tool.title} className="info-card">
            <span className="badge">{tool.badge}</span>
            <h3>{tool.title}</h3>
            <p>{tool.description}</p>
            <button className="text-link-button" onClick={() => navigate(tool.title === "Budget Calculator" ? "budget" : "tools")}>Learn more →</button>
          </article>
        ))}
      </section>

      <section className="split-panel">
        <div className="split-panel__content">
          <div className="eyebrow eyebrow--dark">How the site flows</div>
          <h2 className="section-title">Cleaner navigation between pages, tools, and future accounts</h2>
          <div className="timeline-list">
            <div className="timeline-item">
              <strong>1. Explore</strong>
              <span>Start on Home, then jump to Tools or go straight into the Budget Calculator.</span>
            </div>
            <div className="timeline-item">
              <strong>2. Save</strong>
              <span>Your calculator data is stored locally now so you do not lose it while browsing the site on this device.</span>
            </div>
            <div className="timeline-item">
              <strong>3. Grow</strong>
              <span>The Login / Sign Up area is ready as the front-end entry point for future user accounts and cloud syncing.</span>
            </div>
          </div>
        </div>

        <div className="feature-stack">
          <div className="feature-card">
            <div className="feature-card__title">Better movement through the site</div>
            <p>Every page now points people toward the next logical action instead of leaving them at a dead end.</p>
          </div>
          <div className="feature-card">
            <div className="feature-card__title">Visual warmth</div>
            <p>Family-friendly visuals help the landing page feel more like a product and less like a plain text placeholder.</p>
          </div>
          <div className="feature-card">
            <div className="feature-card__title">Ready for accounts</div>
            <p>When you are ready, the next build can connect Login / Sign Up to Supabase or Firebase for real profiles.</p>
          </div>
        </div>
      </section>

      <section className="cta-banner">
        <div>
          <div className="eyebrow">Start with the tool you already have</div>
          <h2>Use the budget calculator now, then add real accounts next.</h2>
          <p>
            This keeps momentum: the existing budget tool stays intact, while the site begins looking and behaving
            like a real family finance product.
          </p>
        </div>
        <div className="cta-banner__actions">
          <button className="primary-button" onClick={() => navigate("budget")}>Go to Budget</button>
          <button className="secondary-button" onClick={() => navigate("login")}>Open Login Area</button>
        </div>
      </section>
    </div>
  );
}
