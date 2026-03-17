import type { PageComponentProps } from "../navigation";

export default function LoginPage({ navigate }: PageComponentProps) {
  return (
    <div className="page-stack">
      <section className="page-hero page-hero--compact">
        <div>
          <div className="eyebrow">Account area</div>
          <h1 className="section-title">Login / Sign Up front-end</h1>
          <p className="section-copy">
            This page gives the site the entry point and structure for future accounts. Real profile-based syncing across devices will need a backend service such as Supabase or Firebase.
          </p>
        </div>
      </section>

      <section className="grid-section grid-section--two">
        <article className="login-card">
          <div className="info-card__eyebrow">Returning users</div>
          <h2>Sign in</h2>
          <div className="form-stack">
            <label className="field-label">
              <span>Email</span>
              <input className="field-input" type="email" placeholder="name@example.com" />
            </label>
            <label className="field-label">
              <span>Password</span>
              <input className="field-input" type="password" placeholder="••••••••" />
            </label>
            <button className="primary-button" type="button">Sign in</button>
          </div>
        </article>

        <article className="login-card">
          <div className="info-card__eyebrow">New users</div>
          <h2>Create account</h2>
          <div className="form-stack">
            <label className="field-label">
              <span>Name</span>
              <input className="field-input" type="text" placeholder="Family name or household name" />
            </label>
            <label className="field-label">
              <span>Email</span>
              <input className="field-input" type="email" placeholder="name@example.com" />
            </label>
            <label className="field-label">
              <span>Password</span>
              <input className="field-input" type="password" placeholder="Create a password" />
            </label>
            <button className="secondary-button" type="button">Create account</button>
          </div>
        </article>
      </section>

      <section className="grid-section grid-section--three">
        <article className="info-card info-card--soft">
          <h3>What works today</h3>
          <p>The budget calculator already saves data locally in the browser on this device.</p>
        </article>
        <article className="info-card info-card--soft">
          <h3>What accounts would add</h3>
          <p>Profiles, cloud saving, access across devices, and the ability to associate budgets to specific users.</p>
        </article>
        <article className="info-card info-card--soft">
          <h3>Recommended next build</h3>
          <p>Connect this page to Supabase Auth or Firebase Auth, then move budget snapshots into a database.</p>
        </article>
      </section>

      <section className="cta-banner cta-banner--light">
        <div>
          <div className="eyebrow eyebrow--dark">Current reality</div>
          <h2>Accounts need a backend, but the site can be shaped for it now.</h2>
          <p>This keeps your current work intact while preparing the product for the next stage.</p>
        </div>
        <div className="cta-banner__actions">
          <button className="primary-button" onClick={() => navigate("budget")}>Use the budget tool</button>
          <button className="secondary-button" onClick={() => navigate("home")}>Back home</button>
        </div>
      </section>
    </div>
  );
}
