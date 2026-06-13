import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "./NotFound.css";

const NotFound = () => {
  const { t } = useTranslation();

  return (
    <div className="notfound-container">
      <h1 className="notfound-code">404</h1>

      <p className="notfound-text">
        {t("notFound.title")}
      </p>

      <Link to="/">
        <button className="notfound-btn">{t("notFound.action")}</button>
      </Link>
    </div>
  );
};

export default NotFound;
