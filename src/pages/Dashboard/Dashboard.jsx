import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  API_BASE,
  firstArray,
  getAuthHeaders,
  getStoredUser,
  request,
} from "../../utils/appHelpers";
import "./Dashboard.css";

const LINKS = {
  admin: [
    { path: "/dashboard/orders", labelKey: "sidebar.orders" },
    { path: "/dashboard/products", labelKey: "sidebar.products" },
    { path: "/dashboard/inventory", labelKey: "sidebar.inventory" },
    { path: "/dashboard/users", labelKey: "sidebar.users" },
  ],
  manager: [
    { path: "/dashboard/orders", labelKey: "sidebar.orders" },
    { path: "/dashboard/products", labelKey: "sidebar.products" },
    { path: "/dashboard/inventory", labelKey: "sidebar.inventory" },
    { path: "/dashboard/categories", labelKey: "sidebar.categories" },
  ],
  cashier: [
    { path: "/dashboard/orders", labelKey: "sidebar.orders" },
    { path: "/dashboard/products", labelKey: "sidebar.products" },
  ],
  kitchen: [
    { path: "/dashboard/kitchen", labelKey: "sidebar.kitchen" },
    { path: "/dashboard/orders", labelKey: "sidebar.orders" },
  ],
};

function readOrders(data) {
  return firstArray(data?.data?.orders, data?.orders, data?.data?.data?.orders, data?.data);
}

function readProducts(data) {
  return firstArray(data?.data?.products, data?.products, data?.data?.data?.products, data?.data);
}

function readCategories(data) {
  return firstArray(data?.data?.categories, data?.categories, data?.data?.data?.categories, data?.data);
}

function readUsers(data) {
  return firstArray(data?.data?.users, data?.users, data?.data?.data?.users, data?.data);
}

function readInventory(data) {
  return firstArray(data?.data?.data, data?.data?.inventory, data?.inventory, data?.data);
}

function getOrderStatus(order) {
  return String(order?.status || "pending").toLowerCase();
}

function getOrderTotal(order) {
  return Number(order?.total_amount ?? order?.total ?? order?.grandTotal ?? order?.summary?.total ?? 0);
}

function getOrderLabel(order, index) {
  return order?.orderNumber || order?.order_number || order?._id || `#${index + 1}`;
}

function getInventoryState(item) {
  const quantity = Number(item?.quantity ?? item?.stock ?? item?.currentStock ?? 0);
  const threshold = Number(item?.low_stock_threshold ?? item?.threshold ?? 10);

  if (quantity <= 0) {
    return "out";
  }

  if (quantity <= threshold) {
    return "low";
  }

  return "healthy";
}

function isToday(value) {
  if (!value) {
    return false;
  }

  const inputDate = new Date(value);
  const today = new Date();

  return inputDate.toDateString() === today.toDateString();
}

function formatDate(value) {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleString();
}

function formatMoney(value) {
  return `${Number(value || 0).toFixed(2)} EGP`;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const user = getStoredUser();
  const role = user?.role || "admin";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState({
    orders: [],
    products: [],
    categories: [],
    users: [],
    inventory: [],
  });

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const nextData = {
        orders: [],
        products: [],
        categories: [],
        users: [],
        inventory: [],
      };

      const headers = getAuthHeaders();

      const ordersData = await request(`${API_BASE}/orders`, { headers });
      nextData.orders = readOrders(ordersData);

      if (role !== "kitchen") {
        const productsData = await request(`${API_BASE}/products`, { headers });
        nextData.products = readProducts(productsData);
      }

      if (role === "admin" || role === "manager") {
        const categoriesData = await request(`${API_BASE}/categories`, { headers });
        const inventoryData = await request(`${API_BASE}/inventory`, { headers });

        nextData.categories = readCategories(categoriesData);
        nextData.inventory = readInventory(inventoryData);
      }

      if (role === "admin") {
        const usersData = await request(`${API_BASE}/users`, { headers });
        nextData.users = readUsers(usersData);
      }

      setData(nextData);
    } catch (loadError) {
      setError(loadError.message || t("dashboard.loadError"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const orders = [...data.orders].sort(
    (left, right) => new Date(right?.createdAt || 0) - new Date(left?.createdAt || 0)
  );
  const recentOrders = orders.slice(0, 5);
  const todayOrders = orders.filter((order) => isToday(order?.createdAt));
  const pendingOrders = orders.filter((order) => getOrderStatus(order) === "pending");
  const readyOrders = orders.filter((order) => getOrderStatus(order) === "ready");
  const lowStockItems = data.inventory.filter((item) => getInventoryState(item) !== "healthy");
  const activeUsers = data.users.filter((item) => item?.is_active !== false);
  const todayRevenue = todayOrders.reduce((total, order) => total + getOrderTotal(order), 0);

  const cards = [
    { label: t("dashboard.totalOrders"), value: orders.length },
    { label: t("dashboard.todayOrders"), value: todayOrders.length },
    { label: t("dashboard.pendingOrders"), value: pendingOrders.length },
    { label: t("dashboard.readyOrders"), value: readyOrders.length },
  ];

  if (role !== "kitchen") {
    cards.push({ label: t("dashboard.totalProducts"), value: data.products.length });
  }

  if (role === "admin" || role === "manager") {
    cards.push({ label: t("dashboard.totalCategories"), value: data.categories.length });
    cards.push({ label: t("dashboard.inventoryItems"), value: data.inventory.length });
    cards.push({ label: t("dashboard.lowStockItems"), value: lowStockItems.length });
  }

  if (role === "admin") {
    cards.push({ label: t("dashboard.totalUsers"), value: data.users.length });
    cards.push({ label: t("dashboard.activeUsers"), value: activeUsers.length });
  }

  cards.push({ label: t("dashboard.todayRevenue"), value: formatMoney(todayRevenue) });

  if (loading) {
    return <div className="dashboard-loading">{t("dashboard.loading")}</div>;
  }

  return (
    <section className="dashboard-page">
      <div className={`dashboard-hero dashboard-hero--${role}`}>
        <div>
          <span className="dashboard-role-pill">{t(`roles.${role}`)}</span>
          <h1>{t(`dashboard.title.${role}`)}</h1>
          <p>{t(`dashboard.text.${role}`)}</p>
        </div>

        <button className="dashboard-refresh-btn" onClick={loadDashboard} type="button">
          {t("dashboard.refresh")}
        </button>
      </div>

      {error ? (
        <div className="dashboard-banner dashboard-banner--error">
          <span>{error}</span>
          <button onClick={loadDashboard} type="button">
            {t("dashboard.retry")}
          </button>
        </div>
      ) : null}

      <div className="dashboard-overview-grid">
        {cards.map((card) => (
          <div className="dashboard-overview-card" key={card.label}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </div>
        ))}
      </div>

      <div className="dashboard-panels-grid">
        <div className="dashboard-panel">
          <div className="dashboard-panel__header">
            <div>
              <span className="dashboard-panel__eyebrow">{t("dashboard.ordersEyebrow")}</span>
              <h2>{t("dashboard.latestOrders")}</h2>
              <p>{t("dashboard.latestOrdersHint")}</p>
            </div>
          </div>

          {recentOrders.length === 0 ? (
            <div className="dashboard-empty">{t("dashboard.noOrders")}</div>
          ) : (
            <div className="dashboard-orders-list">
              {recentOrders.map((order, index) => {
                const status = getOrderStatus(order);

                return (
                  <div className="dashboard-orders-list__item" key={order?._id || index}>
                    <div>
                      <strong>{getOrderLabel(order, index)}</strong>
                      <span>{formatDate(order?.createdAt)}</span>
                    </div>
                    <span className={`dashboard-status dashboard-status--${status}`}>
                      {t(`status.${status}`, status)}
                    </span>
                    <strong>{formatMoney(getOrderTotal(order))}</strong>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="dashboard-panel">
          <div className="dashboard-panel__header">
            <div>
              <span className="dashboard-panel__eyebrow">{t("dashboard.stockEyebrow")}</span>
              <h2>{t("dashboard.lowStock")}</h2>
              <p>{t("dashboard.lowStockHint")}</p>
            </div>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="dashboard-empty">{t("dashboard.noStock")}</div>
          ) : (
            <div className="dashboard-stock-list">
              {lowStockItems.slice(0, 5).map((item, index) => {
                const stockState = getInventoryState(item);

                return (
                  <div className="dashboard-stock-list__item" key={item?._id || index}>
                    <div>
                      <strong>{item?.product?.name || item?.productName || t("inventory.product")}</strong>
                      <span>
                        {t("dashboard.total")}: {Number(item?.quantity ?? item?.stock ?? 0)}
                      </span>
                    </div>
                    <span className={`dashboard-stock-pill dashboard-stock-pill--${stockState}`}>
                      {t(`status.${stockState}`, stockState)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="dashboard-panel dashboard-panel--full">
          <div className="dashboard-panel__header">
            <div>
              <span className="dashboard-panel__eyebrow">{t("dashboard.navigateEyebrow")}</span>
              <h2>{t("dashboard.quickLinks")}</h2>
              <p>{t("dashboard.quickLinksHint")}</p>
            </div>
          </div>

          <div className="dashboard-actions-grid">
            {(LINKS[role] || []).map((item) => (
              <button
                className="dashboard-quick-action"
                key={item.path}
                onClick={() => navigate(item.path)}
                type="button"
              >
                <strong>{t(item.labelKey)}</strong>
                <span>{t("common.open")}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Dashboard;
