import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { API_BASE, getAuthHeaders, getStoredUser, request } from "../../utils/appHelpers";
import "./UserProfile.css";

const ROLE_OPTIONS = ["admin", "manager", "cashier", "kitchen"];

const BackIcon = ({ isRTL }) => (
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

const UserProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === "ar";

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newPassword, setNewPassword] = useState("");
  const currentUser = getStoredUser();

  const isProfile = !id;
  const isAdmin = currentUser?.role === "admin";
  const canEdit = isAdmin && !isProfile;
  const isSelf = currentUser?._id === userData?._id;
  const canEditRoleSettings = canEdit && !isSelf;
  const targetId = id || currentUser?._id;

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await request(`${API_BASE}/users/${targetId}`, {
          headers: getAuthHeaders(),
        });
        setUserData(data?.data?.user ?? null);
      } catch (error) {
        console.error("Failed to fetch user", error);
        setUserData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [targetId]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      await request(`${API_BASE}/users/${userData._id}`, {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          ...userData,
          ...(newPassword && { password: newPassword }),
        }),
      });

      navigate("/dashboard/users");
    } catch (error) {
      console.error(error);
    }
  };

  if (loading || !userData) {
    return <div className="profile-loading">{t("profile.loading")}</div>;
  }

  return (
    <section className="profile-page" dir={isRTL ? "rtl" : "ltr"}>
      <div className="profile-shell">
        <div className="profile-topbar">
          <button
            onClick={() => navigate(isProfile ? "/dashboard" : "/dashboard/users")}
            className="profile-back"
            type="button"
          >
            <BackIcon isRTL={isRTL} />
            {t("common.back")}
          </button>

          <span className={`profile-mode ${canEdit ? "profile-mode--edit" : ""}`}>
            {canEdit ? t("profile.editable") : t("profile.viewOnly")}
          </span>
        </div>

        <div className="profile-hero">
          <div className="profile-hero__main">
            <div className="profile-avatar">{userData.name?.[0]?.toUpperCase() ?? "U"}</div>
            <div className="profile-hero__copy">
              <h1>{isProfile ? t("profile.profileTitle") : t("profile.editTitle")}</h1>
              <p>{isProfile ? t("profile.profileSubtitle") : t("profile.subtitle")}</p>
              <div className="profile-meta">
                <span className={`profile-badge profile-badge--role profile-badge--${userData.role}`}>
                  {t(`roles.${userData.role}`, userData.role)}
                </span>
                <span
                  className={`profile-badge ${
                    userData.is_active !== false
                      ? "profile-badge--active"
                      : "profile-badge--inactive"
                  }`}
                >
                  {userData.is_active !== false ? t("status.active") : t("status.inactive")}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-grid">
          <div className="profile-panel">
            <div className="profile-panel__header">
              <h2>{t("profile.identity")}</h2>
            </div>

            <div className="profile-form">
              <div className="profile-field">
                <label>{t("profile.name")}</label>
                <input
                  name="name"
                  value={userData.name || ""}
                  onChange={handleChange}
                  disabled={!canEdit}
                />
              </div>

              <div className="profile-field">
                <label>{t("profile.email")}</label>
                <input value={userData.email || ""} disabled dir="ltr" />
              </div>

              <div className="profile-field">
                <label>{t("profile.phone")}</label>
                <input
                  name="phone"
                  value={userData.phone || ""}
                  onChange={handleChange}
                  disabled={!canEdit}
                  dir="ltr"
                />
              </div>
            </div>
          </div>

          <div className="profile-panel">
            <div className="profile-panel__header">
              <h2>{t("profile.access")}</h2>
            </div>

            <div className="profile-form">
              <div className="profile-field">
                <label>{t("profile.role")}</label>
                <select
                  name="role"
                  value={userData.role}
                  onChange={handleChange}
                  disabled={!canEditRoleSettings}
                >
                  {ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role}>
                      {t(`roles.${role}`)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="profile-field">
                <label>{t("profile.status")}</label>
                <select
                  name="is_active"
                  value={userData.is_active ? "true" : "false"}
                  onChange={(event) =>
                    setUserData((prev) => ({
                      ...prev,
                      is_active: event.target.value === "true",
                    }))
                  }
                  disabled={!canEditRoleSettings}
                >
                  <option value="true">{t("status.active")}</option>
                  <option value="false">{t("status.inactive")}</option>
                </select>
              </div>

              {canEdit && isSelf ? (
                <p className="profile-field__hint profile-field__hint--warning">
                  {t("profile.selfGuard")}
                </p>
              ) : null}
            </div>
          </div>

          <div className="profile-panel">
            <div className="profile-panel__header">
              <h2>{t("profile.security")}</h2>
            </div>

            <div className="profile-form">
              {isAdmin ? (
                <div className="profile-field">
                  <label>{t("profile.password")}</label>
                  <input
                    type="password"
                    placeholder={t("profile.password")}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    dir="ltr"
                  />
                  <span className="profile-field__hint">{t("profile.passwordHint")}</span>
                </div>
              ) : (
                <button
                  className="profile-secondary"
                  type="button"
                  onClick={() => navigate("/change-password")}
                >
                  {t("profile.changePassword")}
                </button>
              )}
            </div>
          </div>

          <div className="profile-panel">
            <div className="profile-panel__header">
              <h2>{t("profile.documents")}</h2>
            </div>

            <div className="profile-docs">
              <div className="profile-doc">
                <span>{t("profile.idFront")}</span>
                <strong>{t("profile.notAvailable")}</strong>
              </div>
              <div className="profile-doc">
                <span>{t("profile.idBack")}</span>
                <strong>{t("profile.notAvailable")}</strong>
              </div>
            </div>
          </div>
        </div>

        {canEdit ? (
          <div className="profile-actions">
            <button className="profile-save" onClick={handleSave} type="button">
              {t("profile.save")}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default UserProfile;
