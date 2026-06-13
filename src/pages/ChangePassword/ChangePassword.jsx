import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import "./ChangePassword.css";
import { API_BASE, getAuthHeaders, request } from "../../utils/appHelpers";

const ChangePassword = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === "ar";

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
    setMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      setError(t("changePassword.required"));
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError(t("changePassword.mismatch"));
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      await request(`${API_BASE}/auth/change-password`, {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
          confirmPassword: form.confirmPassword,
        }),
      });

      setMessage(t("changePassword.success"));
      setForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      setError(error.message || t("changePassword.failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="change-password-page" dir={isRTL ? "rtl" : "ltr"}>
      <div className="change-password-card">
        <button
          type="button"
          className="change-password-back"
          onClick={() => navigate(-1)}
        >
          {t("common.back")}
        </button>

        <h1>{t("changePassword.title")}</h1>
        <p>{t("changePassword.subtitle")}</p>

        <form className="change-password-form" onSubmit={handleSubmit}>
          <label>
            <span>{t("changePassword.currentPassword")}</span>
            <input
              type="password"
              name="currentPassword"
              value={form.currentPassword}
              onChange={handleChange}
              placeholder={t("changePassword.currentPlaceholder")}
              dir="ltr"
            />
          </label>

          <label>
            <span>{t("changePassword.newPassword")}</span>
            <input
              type="password"
              name="newPassword"
              value={form.newPassword}
              onChange={handleChange}
              placeholder={t("changePassword.newPlaceholder")}
              dir="ltr"
            />
          </label>

          <label>
            <span>{t("changePassword.confirmPassword")}</span>
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder={t("changePassword.confirmPlaceholder")}
              dir="ltr"
            />
          </label>

          {error ? <p className="change-password-error">{error}</p> : null}
          {message ? <p className="change-password-success">{message}</p> : null}

          <button type="submit" className="change-password-submit" disabled={loading}>
            {loading ? t("changePassword.saving") : t("changePassword.save")}
          </button>
        </form>
      </div>
    </section>
  );
};

export default ChangePassword;
