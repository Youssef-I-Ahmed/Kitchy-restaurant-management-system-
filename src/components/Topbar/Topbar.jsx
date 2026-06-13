import React, { useContext, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ThemeContext } from "../../context/ThemeContext";
import { clearDemoSession } from "../../utils/demoData";
import darkLogo from "../../assets/images/white-logo.png";
import lightLogo from "../../assets/images/black-logo.png";
import "./Topbar.css";

const TITLES = {
  "/dashboard": "sidebar.dashboard",
  "/dashboard/categories": "sidebar.categories",
  "/dashboard/products": "sidebar.products",
  "/dashboard/orders": "sidebar.orders",
  "/dashboard/inventory": "sidebar.inventory",
  "/dashboard/kitchen": "sidebar.kitchen",
  "/dashboard/users": "sidebar.users",
  "/dashboard/register": "sidebar.addUser",
  "/dashboard/profile": "topbar.profile",
};

const SunIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2" />
    <path d="M12 20v2" />
    <path d="m4.93 4.93 1.41 1.41" />
    <path d="m17.66 17.66 1.41 1.41" />
    <path d="M2 12h2" />
    <path d="M20 12h2" />
  </svg>
);

const MoonIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 12.79A9 9 0 1 1 11.21 3c0 .28 0 .57.02.85A7 7 0 0 0 20.15 12c.28 0 .57-.01.85-.02z" />
  </svg>
);

const Topbar = ({ user, setSidebarOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const { theme, toggleLang, toggleTheme } = useContext(ThemeContext);
  const [showMenu, setShowMenu] = useState(false);

  const currentLanguage = i18n.language;
  const pageTitle = t(TITLES[location.pathname] || "sidebar.dashboard");
  const roleLabel = user?.role ? t(`roles.${user.role}`) : "";

  const handleLogout = () => {
    clearDemoSession();
    navigate("/");
  };

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          className="topbar__menu-btn"
          onClick={() => setSidebarOpen((current) => !current)}
          type="button"
        >
          <span />
          <span />
          <span />
        </button>

        <div className="topbar__brand">
          <div className="topbar__brand-mark">
            <img src={theme === "dark" ? darkLogo : lightLogo} alt="Kitchy" />
          </div>

          <div className="topbar__brand-text">
            <span className="topbar__brand-name">Kitchy</span>
            <h2 className="topbar__title">{pageTitle}</h2>
          </div>
        </div>
      </div>

      <div className="topbar__right">
        <div className="topbar__controls">
          <button className="topbar__btn topbar__btn--lang" onClick={toggleLang} type="button">
            {currentLanguage === "en" ? "AR" : "EN"}
          </button>

          <button
            className="topbar__btn topbar__btn--theme"
            onClick={toggleTheme}
            type="button"
            aria-label={t("topbar.toggleTheme")}
          >
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>

        <div className={`topbar__user ${showMenu ? "topbar__user--open" : ""}`}>
          <div className="topbar__avatar">{user?.name?.[0]?.toUpperCase() || "U"}</div>

          <div className="topbar__user-info">
            <span className="topbar__user-name">{user?.name}</span>
            <span className="topbar__user-role">{roleLabel}</span>
          </div>

          <button
            className={`topbar__chevron ${showMenu ? "topbar__chevron--up" : ""}`}
            onClick={() => setShowMenu((current) => !current)}
            type="button"
          >
            {"<"}
          </button>

          {showMenu ? (
            <div className="topbar__dropdown">
              <button
                className="topbar__dropdown-item"
                onClick={() => {
                  navigate("/dashboard/profile");
                  setShowMenu(false);
                }}
                type="button"
              >
                <span className="topbar__dropdown-icon">O</span>
                {t("topbar.profile")}
              </button>

              <div className="topbar__dropdown-divider" />

              <button
                className="topbar__dropdown-item topbar__dropdown-item--danger"
                onClick={handleLogout}
                type="button"
              >
                <span className="topbar__dropdown-icon">{"->"}</span>
                {t("topbar.logout")}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
