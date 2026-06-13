import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "./Login.css";
import Navbar from "../../components/Navbar/Navbar";
import { API_BASE, request } from "../../utils/appHelpers";
import { getRoleFromDemoEmail, resetDemoData, startDemoSession } from "../../utils/demoData";

import video from "../../assets/hero-video.mp4";

const DEMO_ROLES = ["admin", "manager", "cashier", "kitchen"];

const Login = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [demoRole, setDemoRole] = useState("manager");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/dashboard");
    }
  }, [navigate]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const goToDemo = (role = "manager", shouldReset = false) => {
    startDemoSession(role, shouldReset);
    navigate("/dashboard");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const demoEmailRole = getRoleFromDemoEmail(form.email);

    if (demoEmailRole) {
      goToDemo(demoEmailRole);
      return;
    }

    try {
      const data = await request(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.data.user));

      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <Navbar />
      <video autoPlay muted loop playsInline className="hero-video">
        <source src={video} type="video/mp4" />
      </video>

      <div className="overlay"></div>

      <form className="login-card" onSubmit={handleSubmit}>
        <h2 className="login-title">{t("login.title")}</h2>

        {error ? <p className="login-error">{error}</p> : null}
        <input
          type="email"
          name="email"
          placeholder={t("login.email")}
          value={form.email}
          onChange={handleChange}
          className="login-input"
          required
        />

        <input
          type="password"
          name="password"
          placeholder={t("login.password")}
          value={form.password}
          onChange={handleChange}
          className="login-input"
          required
        />

        <button className="login-btn" disabled={loading}>
          {loading ? t("login.loading") : t("login.title")}
        </button>

        <div className="demo-login-panel">
          <div className="demo-login-panel__header">
            <span>View Demo</span>
            <button
              className="demo-login-panel__reset"
              onClick={() => resetDemoData()}
              type="button"
            >
              Reset data
            </button>
          </div>

          <button
            className="demo-login-panel__guest"
            onClick={() => goToDemo("manager")}
            type="button"
          >
            Login as Guest
          </button>

          <div className="demo-login-panel__row">
            <select value={demoRole} onChange={(event) => setDemoRole(event.target.value)}>
              {DEMO_ROLES.map((role) => (
                <option key={role} value={role}>
                  Login as {role.charAt(0).toUpperCase() + role.slice(1)}
                </option>
              ))}
            </select>
            <button onClick={() => goToDemo(demoRole)} type="button">
              Open
            </button>
          </div>

          <small>
            Demo credentials also work: manager@kitchy.demo / any password
          </small>
        </div>
      </form>
    </div>
  );
};

export default Login;
