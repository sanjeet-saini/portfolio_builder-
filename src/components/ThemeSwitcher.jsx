export default function ThemeSwitcher({ theme, themes, onThemeChange }) {
  return (
    <div className="theme-grid">
      {Object.entries(themes).map(([themeId, themeInfo]) => (
        <button
          key={themeId}
          className={`theme-option ${theme === themeId ? "active" : ""}`}
          onClick={(event) => onThemeChange(themeId, event)}
          aria-pressed={theme === themeId}
          title={themeInfo.description}
        >
          <span className={`theme-thumb theme-${themeId}`} aria-hidden="true">
            <i />
            <b />
            <b />
          </span>
          {themeInfo.name}
        </button>
      ))}
    </div>
  );
}
