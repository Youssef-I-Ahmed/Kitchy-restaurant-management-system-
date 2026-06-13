import React, { useContext } from "react";
import { useTranslation } from "react-i18next";
import "./Navbar.css";
import darkLogo from "../../assets/images/white-logo.png";
import lightLogo from "../../assets/images/black-logo.png";
import { ThemeContext } from "../../context/ThemeContext";

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme, toggleLang } = useContext(ThemeContext);
  const isArabic = i18n.language === "ar";

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="logo">
          {theme === "dark" ? (
            <img src={darkLogo} alt="Kitchy Logo" />
          ) : (
            <img src={lightLogo} alt="Kitchy Logo" />
          )}
        </div>

        <div className="nav-actions">
          <button
            className="lang-toggle"
            onClick={toggleLang}
            type="button"
            aria-label={t("navbar.switchLanguage")}
          >
            {isArabic ? "EN" : "AR"}
          </button>

          <button
            className="theme-toggle"
            onClick={toggleTheme}
            type="button"
            aria-label={t("topbar.toggleTheme")}
          >
            <div className="theme-toggle-knob">
              <span className="theme-icon">{theme === "dark" ? "M" : "S"}</span>
            </div>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
