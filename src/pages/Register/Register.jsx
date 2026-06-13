import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import "./Register.css";
import { API_BASE, getAuthHeaders, request } from "../../utils/appHelpers";

const ROLE_OPTIONS = ["admin", "manager", "cashier", "kitchen"];

const BackArrow = ({ isRTL }) => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ transform: isRTL ? "scaleX(-1)" : "none" }}
  >
    <path d="M19 12H5M12 5l-7 7 7 7" />
  </svg>
);

const PersonIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const MailIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="M2 9l10 6 10-6" />
  </svg>
);

const LockIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const ShieldIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z" />
  </svg>
);

const validate = (form, t) => {
  const errors = {};

  if (!form.name.trim()) {
    errors.name = t("register.required");
  }

  if (!form.email.trim()) {
    errors.email = t("register.required");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = t("register.invalidEmail");
  }

  if (!form.password) {
    errors.password = t("register.required");
  } else if (form.password.length < 8) {
    errors.password = t("register.weakPass");
  }

  return errors;
};

const Register = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === "ar";

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "cashier",
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }

    setApiError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validate(form, t);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setApiError("");

    try {
      const data = await request(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify(form),
      });

      const newUser = data?.data?.user;
      navigate(newUser?._id ? `/dashboard/users/${newUser._id}` : "/dashboard/users");
    } catch (error) {
      setApiError(error.message || t("register.networkError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="register-page" dir={isRTL ? "rtl" : "ltr"}>
      <div className="register-shell">
        <button
          className="register-back"
          onClick={() => navigate("/dashboard/users")}
          type="button"
        >
          <BackArrow isRTL={isRTL} />
          {t("register.back")}
        </button>

        <div className="register-card">
          <div className="register-card__hero">
            <div className="register-card__hero-copy">
              <span className="register-card__badge">{t("register.badge")}</span>
              <h1 className="register-card__title">{t("register.title")}</h1>
              <p className="register-card__subtitle">{t("register.subtitle")}</p>
            </div>

            <div className="register-card__tip">
              <span className="register-card__tip-icon">
                <ShieldIcon />
              </span>
              <div>
                <strong>{t("register.summaryTitle")}</strong>
                <p>{t("register.summaryText")}</p>
              </div>
            </div>
          </div>

          <form className="register-form" onSubmit={handleSubmit} noValidate>
            <div className="register-form__grid">
              <div className="register-field">
                <label htmlFor="reg-name">{t("register.name")}</label>
                <div className="register-input-wrap">
                  <PersonIcon />
                  <input
                    id="reg-name"
                    name="name"
                    type="text"
                    placeholder={t("register.namePh")}
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                  />
                </div>
                {errors.name ? <span className="register-field__error">{errors.name}</span> : null}
              </div>

              <div className="register-field">
                <label htmlFor="reg-email">{t("register.email")}</label>
                <div className="register-input-wrap">
                  <MailIcon />
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    placeholder={t("register.emailPh")}
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    dir="ltr"
                  />
                </div>
                {errors.email ? <span className="register-field__error">{errors.email}</span> : null}
              </div>

              <div className="register-field">
                <label htmlFor="reg-password">{t("register.password")}</label>
                <div className="register-input-wrap">
                  <LockIcon />
                  <input
                    id="reg-password"
                    name="password"
                    type="password"
                    placeholder={t("register.passwordPh")}
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    dir="ltr"
                  />
                </div>
                {errors.password ? (
                  <span className="register-field__error">{errors.password}</span>
                ) : null}
              </div>

              <div className="register-field">
                <label htmlFor="reg-role">{t("register.role")}</label>
                <div className="register-select-wrap">
                  <select id="reg-role" name="role" value={form.role} onChange={handleChange}>
                    {ROLE_OPTIONS.map((role) => (
                      <option key={role} value={role}>
                        {t(`roles.${role}`)}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="register-field__hint">{t("register.roleHint")}</span>
              </div>
            </div>

            {apiError ? <p className="register-api-error">{apiError}</p> : null}

            <div className="register-actions">
              <button
                type="button"
                className="register-secondary"
                onClick={() => navigate("/dashboard/users")}
              >
                {t("register.back")}
              </button>

              <button type="submit" className="register-submit" disabled={loading}>
                {loading ? (
                  <>
                    <span className="register-spinner" />
                    {t("register.loading")}
                  </>
                ) : (
                  t("register.submit")
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Register;
