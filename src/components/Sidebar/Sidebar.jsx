import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "./Sidebar.css";

const Icon = ({ d, viewBox = "0 0 24 24" }) => (
  <svg
    viewBox={viewBox}
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {Array.isArray(d)
      ? d.map((path, i) => <path key={i} d={path} />)
      : <path d={d} />}
  </svg>
);

const ICONS = {
  dashboard: (
    <Icon d={["M3 3h7v7H3z", "M14 3h7v7h-7z", "M3 14h7v7H3z", "M14 14h7v7h-7z"]} />
  ),
  categories: <Icon d={["M4 6h16", "M4 12h16", "M4 18h10"]} />,
  products: (
    <Icon
      d={[
        "M3 2h2l2.4 12.4",
        "M9 14h9l2-8H7",
        "M9 20a1 1 0 1 0 2 0 1 1 0 0 0-2 0",
        "M18 20a1 1 0 1 0 2 0 1 1 0 0 0-2 0",
      ]}
    />
  ),
  orders: (
    <Icon
      d={[
        "M9 5H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2",
        "M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v0",
        "M9 12h6",
        "M9 16h4",
      ]}
    />
  ),
  inventory: (
    <Icon
      d={[
        "M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z",
        "M16 3H8a2 2 0 0 0-2 2v2h12V5a2 2 0 0 0-2-2z",
      ]}
    />
  ),
  kitchen: <Icon d={["M18 6a4 4 0 1 0-8 0", "M4 8v13a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V8H4z", "M10 10v4", "M14 10v4"]} />,
  users: (
    <Icon
      d={[
        "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2",
        "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
        "M23 21v-2a4 4 0 0 0-3-3.87",
        "M16 3.13a4 4 0 0 1 0 7.75",
      ]}
    />
  ),
  addUser: (
    <Icon
      d={[
        "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
        "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
        "M19 8v6",
        "M22 11h-6",
      ]}
    />
  ),
};

const CollapseIcon = ({ collapsed, isRTL }) => {
  const dir = isRTL ? (collapsed ? 1 : -1) : collapsed ? -1 : 1;

  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transform: `scaleX(${dir})`, transition: "transform 0.3s ease" }}
    >
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
};

const MENU = [
  {
    key: "dashboard",
    icon: ICONS.dashboard,
    labelKey: "sidebar.dashboard",
    path: "/dashboard",
    roles: ["admin", "manager", "cashier", "kitchen"],
  },
  {
    key: "categories",
    icon: ICONS.categories,
    labelKey: "sidebar.categories",
    path: "/dashboard/categories",
    roles: ["admin", "manager"],
  },
  {
    key: "products",
    icon: ICONS.products,
    labelKey: "sidebar.products",
    path: "/dashboard/products",
    roles: ["admin", "manager"],
  },
  {
    key: "orders",
    icon: ICONS.orders,
    labelKey: "sidebar.orders",
    path: "/dashboard/orders",
    roles: ["admin", "manager", "cashier"],
  },
  {
    key: "inventory",
    icon: ICONS.inventory,
    labelKey: "sidebar.inventory",
    path: "/dashboard/inventory",
    roles: ["admin", "manager"],
  },
  {
    key: "kitchen",
    icon: ICONS.kitchen,
    labelKey: "sidebar.kitchen",
    path: "/dashboard/kitchen",
    roles: ["kitchen"],
  },
];

const ADMIN_MENU = [
  {
    key: "users",
    icon: ICONS.users,
    labelKey: "sidebar.users",
    path: "/dashboard/users",
  },
  {
    key: "register",
    icon: ICONS.addUser,
    labelKey: "sidebar.addUser",
    path: "/dashboard/register",
  },
];

const Sidebar = ({ user, sidebarOpen, setSidebarOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const [isMobile, setIsMobile] = useState(false);
  const isRTL = i18n.language === "ar";
  const collapsed = !sidebarOpen;

  useEffect(() => {
    const check = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);

      if (mobile) {
        setSidebarOpen(false);
      }
    };

    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [setSidebarOpen]);

  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [location.pathname, isMobile, setSidebarOpen]);

  const visibleMenu = MENU.filter((item) => item.roles.includes(user?.role));

  const isActive = (path) =>
    location.pathname === path ||
    (path !== "/dashboard" && location.pathname.startsWith(path));

  const handleNav = (path) => {
    navigate(path);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  return (
    <>
      {isMobile && sidebarOpen && (
        <div className="sidebar__backdrop" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={[
          "sidebar",
          collapsed ? "sidebar--collapsed" : "",
          isMobile ? "sidebar--mobile" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        dir={isRTL ? "rtl" : "ltr"}
      >
        <div className="sidebar__top">
          {!isMobile && (
            <button
              className="sidebar__toggle"
              onClick={() => setSidebarOpen((open) => !open)}
              aria-label={collapsed ? t("sidebar.expand") : t("sidebar.collapse")}
            >
              <CollapseIcon collapsed={collapsed} isRTL={isRTL} />
            </button>
          )}
        </div>

        <nav className="sidebar__menu">
          {visibleMenu.map((item) => (
            <button
              key={item.key}
              className={`sidebar__item ${
                isActive(item.path) ? "sidebar__item--active" : ""
              }`}
              onClick={() => handleNav(item.path)}
              data-tooltip={t(item.labelKey)}
            >
              <span className="sidebar__item-icon">{item.icon}</span>
              <span className="sidebar__item-label">{t(item.labelKey)}</span>
            </button>
          ))}
        </nav>

        {user?.role === "admin" && (
          <nav className="sidebar__menu sidebar__menu--admin">
            <span className="sidebar__section-label">
              {t("sidebar.adminSection")}
            </span>

            {ADMIN_MENU.map((item) => (
              <button
                key={item.key}
                className={`sidebar__item sidebar__item--admin ${
                  isActive(item.path) ? "sidebar__item--active" : ""
                }`}
                onClick={() => handleNav(item.path)}
                data-tooltip={t(item.labelKey)}
              >
                <span className="sidebar__item-icon">{item.icon}</span>
                <span className="sidebar__item-label">{t(item.labelKey)}</span>
              </button>
            ))}
          </nav>
        )}

        <div className="sidebar__spacer" />
      </aside>
    </>
  );
};

export default Sidebar;
