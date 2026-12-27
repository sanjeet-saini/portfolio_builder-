import { useEffect, useMemo, useState } from "react";
import Form from "../components/Form.jsx";
import Preview from "../components/Preview.jsx";
import ThemeSwitcher from "../components/ThemeSwitcher.jsx";
import { defaultPortfolio, defaultSectionOrder, portfolioTemplates, themes } from "../utils/defaultData.js";
import { exportPortfolioHtml, printPortfolioCv } from "../utils/exportPortfolio.js";
import { loadFromStorage, saveToStorage } from "../utils/storage.js";
import {
  Briefcase,
  Contact,
  Download,
  Eye,
  FileDown,
  FolderKanban,
  Lightbulb,
  Monitor,
  Palette,
  PencilLine,
  Printer,
  RotateCcw,
  Smartphone,
  UserRound,
  Wrench,
} from "lucide-react";
import { accents } from "../templates/showcase.js";
import { withTransition } from "../utils/transition.js";

// Editor tabs shown in the left rail.
const tabs = [
  { id: "style", label: "Style", icon: Palette },
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "experience", label: "Work", icon: Briefcase },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "contact", label: "Contact", icon: Contact },
];

// Old saved data may not have newly added fields, so this safely fills missing values.
function normalizePortfolio(savedPortfolio) {
  // Text from the demo must not appear inside a portfolio that was saved before these fields existed.
  const newFields = { headline: "", role: "", location: "", status: "", resume: "" };
  return {
    ...defaultPortfolio,
    ...newFields,
    ...savedPortfolio,
    contact: {
      ...defaultPortfolio.contact,
      ...(savedPortfolio?.contact || {}),
    },
    skills: savedPortfolio?.skills || defaultPortfolio.skills,
    experience: savedPortfolio?.experience || defaultPortfolio.experience,
    projects: savedPortfolio?.projects || defaultPortfolio.projects,
  };
}

// Keeps the saved drag order valid when a new section is added later.
function normalizeSectionOrder(savedOrder) {
  const existingSections = Array.isArray(savedOrder) ? savedOrder : defaultSectionOrder;
  // Follow the saved order here, otherwise a reload would undo the user's drag and drop.
  const allowedSections = existingSections.filter((sectionId) => defaultSectionOrder.includes(sectionId));
  const missingSections = defaultSectionOrder.filter((sectionId) => !existingSections.includes(sectionId));
  return [...allowedSections, ...missingSections];
}

export default function App() {
  // Main app state. Each value starts from localStorage first, then falls back to demo data.
  const [portfolio, setPortfolio] = useState(() => normalizePortfolio(loadFromStorage("portfolioData", defaultPortfolio)));
  const [theme, setTheme] = useState(() => loadFromStorage("portfolioTheme", "dark"));
  const [template, setTemplate] = useState(() => loadFromStorage("portfolioTemplate", "showcase"));
  const [accent, setAccent] = useState(() => loadFromStorage("portfolioAccent", "cherry"));
  const [sectionOrder, setSectionOrder] = useState(() =>
    normalizeSectionOrder(loadFromStorage("portfolioSectionOrder", defaultSectionOrder))
  );
  const [zoom, setZoom] = useState(() => loadFromStorage("portfolioZoom", 90));
  const [isMobilePreview, setIsMobilePreview] = useState(() => loadFromStorage("portfolioMobilePreview", false));
  const [tab, setTab] = useState("style");
  // Phones show either the editor or the preview.
  const [mobileView, setMobileView] = useState("edit");

  // Auto-save every important change so refresh/reopen does not erase the builder data.
  useEffect(() => saveToStorage("portfolioData", portfolio), [portfolio]);
  useEffect(() => saveToStorage("portfolioTheme", theme), [theme]);
  useEffect(() => saveToStorage("portfolioTemplate", template), [template]);
  useEffect(() => saveToStorage("portfolioAccent", accent), [accent]);
  useEffect(() => saveToStorage("portfolioSectionOrder", sectionOrder), [sectionOrder]);
  useEffect(() => saveToStorage("portfolioZoom", zoom), [zoom]);
  useEffect(() => saveToStorage("portfolioMobilePreview", isMobilePreview), [isMobilePreview]);

  // Simple rule-based "AI" suggestions. It checks missing or weak portfolio parts.
  const suggestions = useMemo(() => {
    const tips = [];

    if (!portfolio.bio.trim()) {
      tips.push("Add a short professional bio.");
    }

    if (portfolio.projects.filter((project) => project.title.trim()).length < 2) {
      tips.push("Add at least 2 projects.");
    }

    if (portfolio.skills.filter(Boolean).length < 3) {
      tips.push("Add more skills.");
    }

    if (portfolio.experience.filter((item) => item.role.trim() || item.company.trim()).length === 0) {
      tips.push("Add at least one experience entry.");
    }

    if (!portfolio.contact.email.trim() && !portfolio.contact.linkedin.trim()) {
      tips.push("Add one reliable contact method.");
    }

    return tips;
  }, [portfolio]);

  // Restores the sample portfolio without leaving the app in an empty/broken state.
  function resetDemo() {
    setPortfolio(defaultPortfolio);
    setTheme("dark");
    setTemplate("showcase");
    setAccent("cherry");
    setSectionOrder(defaultSectionOrder);
    setZoom(90);
    setIsMobilePreview(false);
  }

  // One-click reset clears localStorage and returns the UI to the default demo portfolio.
  function clearAllData() {
    localStorage.removeItem("portfolioData");
    localStorage.removeItem("portfolioTheme");
    localStorage.removeItem("portfolioTemplate");
    localStorage.removeItem("portfolioAccent");
    localStorage.removeItem("portfolioSectionOrder");
    localStorage.removeItem("portfolioZoom");
    localStorage.removeItem("portfolioMobilePreview");
    resetDemo();
  }

  function changeTheme(nextTheme, event) {
    if (nextTheme !== theme) withTransition("theme", () => setTheme(nextTheme), event);
  }

  const tabIndex = tabs.findIndex((item) => item.id === tab);

  return (
    <main className="app-shell" data-view={mobileView}>
      <div className="backdrop" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <header className="topbar glass">
        <img className="brand-mark" src="./logo.png" alt="" width="52" height="52" />
        <h1>Smart Portfolio Builder</h1>

        <div className="stage-tools">
          <div className="segmented" style={{ "--index": isMobilePreview ? 1 : 0 }}>
            <button aria-pressed={!isMobilePreview} onClick={() => setIsMobilePreview(false)}>
              <Monitor size={17} />
              Desktop
            </button>
            <button aria-pressed={isMobilePreview} onClick={() => setIsMobilePreview(true)}>
              <Smartphone size={17} />
              Mobile
            </button>
          </div>
          <label className="zoom-control">
            <input
              type="range"
              aria-label="Preview zoom"
              min="70"
              max="110"
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
            />
            <span>{zoom}%</span>
          </label>
        </div>

        <div className="action-row">
          <button className="icon-button" aria-label="Reset all data" title="Reset all data" onClick={clearAllData}>
            <RotateCcw size={18} />
          </button>
          <button
            className="icon-button"
            aria-label="Printable CV"
            title="Printable CV"
            onClick={() => printPortfolioCv(portfolio, theme, sectionOrder, template)}
          >
            <Printer size={18} />
          </button>
          <button
            className="icon-button"
            aria-label="Save as PDF"
            title="Save as PDF"
            onClick={() => printPortfolioCv(portfolio, theme, sectionOrder, template)}
          >
            <FileDown size={18} />
          </button>
          <button className="primary-button" onClick={() => exportPortfolioHtml(portfolio, theme, sectionOrder, template, accent)}>
            <Download size={18} />
            <span>
              Export<span className="wide-only"> HTML</span>
            </span>
          </button>
        </div>
      </header>

      <aside className="editor glass">
        <nav className="rail" aria-label="Editor sections" style={{ "--index": tabIndex }}>
          {tabs.map(({ id, label, icon: Icon }) => (
            <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
              <Icon size={20} />
              {label}
            </button>
          ))}
        </nav>

        <div className="editor-body">
          <div className="editor-scroll" key={tab}>
            {tab === "style" ? (
              <div className="form-stack">
                <section className="form-card">
                  <h2>Choose a style</h2>
                  <ThemeSwitcher theme={theme} themes={themes} onThemeChange={changeTheme} />
                  {template === "showcase" && (
                    <div className="accent-row" role="group" aria-label="Accent color">
                      {Object.entries(accents).map(([accentId, info]) => (
                        <button
                          key={accentId}
                          aria-pressed={accent === accentId}
                          onClick={(event) => {
                            if (accent !== accentId) withTransition("theme", () => setAccent(accentId), event);
                          }}
                        >
                          <i style={{ background: info.swatch }} />
                          {info.name}
                        </button>
                      ))}
                    </div>
                  )}
                </section>
                <section className="form-card">
                  <h2>Portfolio type</h2>
                  <div className="template-grid">
                    {Object.entries(portfolioTemplates).map(([templateId, templateInfo]) => (
                      <button
                        key={templateId}
                        className={`template-option ${template === templateId ? "active" : ""}`}
                        onClick={() => setTemplate(templateId)}
                        aria-pressed={template === templateId}
                      >
                        {templateInfo.name}
                        <small>{templateInfo.description}</small>
                      </button>
                    ))}
                  </div>
                </section>
              </div>
            ) : (
              <Form tab={tab} template={template} portfolio={portfolio} onPortfolioChange={setPortfolio} />
            )}
          </div>

          <section className="suggestion-card" aria-live="polite">
            <Lightbulb size={18} aria-hidden="true" />
            <div>
              <h2>Smart suggestions</h2>
              {suggestions.length ? (
                <ul>
                  {suggestions.map((suggestion) => (
                    <li key={suggestion}>{suggestion}</li>
                  ))}
                </ul>
              ) : (
                <p>Your portfolio has the essentials covered.</p>
              )}
            </div>
          </section>
        </div>
      </aside>

      <section className="stage" aria-label="Live preview">
        <Preview
          portfolio={portfolio}
          theme={theme}
          accent={accent}
          template={template}
          sectionOrder={sectionOrder}
          setSectionOrder={setSectionOrder}
          zoom={zoom}
          isMobilePreview={isMobilePreview}
        />
      </section>

      <div className="view-switch segmented glass" style={{ "--index": mobileView === "edit" ? 0 : 1 }}>
        <button aria-pressed={mobileView === "edit"} onClick={() => setMobileView("edit")}>
          <PencilLine size={17} />
          Edit
        </button>
        <button aria-pressed={mobileView === "preview"} onClick={() => setMobileView("preview")}>
          <Eye size={17} />
          Preview
        </button>
      </div>
    </main>
  );
}
