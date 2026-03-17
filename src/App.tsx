import { useMemo, useState } from "react";
import "./site.css";

import HomePage from "./pages/HomePage";
import ToolsPage from "./pages/ToolsPage";
import LearnPage from "./pages/LearnPage";
import AboutPage from "./pages/AboutPage";
import DisclaimerPage from "./pages/DisclaimerPage";
import BudgetToolPage from "./pages/BudgetToolPage";

type PageKey = "home" | "tools" | "learn" | "about" | "disclaimer" | "budget";

export default function App() {
  const [page, setPage] = useState<PageKey>("home");

  const content = useMemo(() => {
    switch (page) {
      case "tools":
        return <ToolsPage />;
      case "learn":
        return <LearnPage />;
      case "about":
        return <AboutPage />;
      case "disclaimer":
        return <DisclaimerPage />;
      case "budget":
        return <BudgetToolPage />;
      case "home":
      default:
        return <HomePage />;
    }
  }, [page]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(180deg, #0b2a4a 0%, #123b68 45%, #0f2f52 100%)",
      }}
    >
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          background: "rgba(7, 20, 38, 0.9)",
          backdropFilter: "blur(8px)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ color: "#f8fafc", fontWeight: 800 }}>
            Family Finance Toolkit
          </div>

          <nav style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {[
              ["home", "Home"],
              ["tools", "Tools"],
              ["budget", "Budget Calculator"],
              ["learn", "Learn"],
              ["about", "About"],
              ["disclaimer", "Disclaimer"],
            ].map(([key, label]) => (
              <button
                key={key}
                onClick={() => setPage(key as PageKey)}
                style={{
                  border: "none",
                  borderRadius: "999px",
                  padding: "10px 14px",
                  cursor: "pointer",
                  fontWeight: 700,
                  background: page === key ? "#e2e8f0" : "rgba(255,255,255,0.08)",
                  color: page === key ? "#0f172a" : "#e2e8f0",
                }}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main style={{ maxWidth: "1200px", margin: "0 auto", padding: "24px 20px 48px" }}>
        {content}
      </main>
    </div>
  );
}