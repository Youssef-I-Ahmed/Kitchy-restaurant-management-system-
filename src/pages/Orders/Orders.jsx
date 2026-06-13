import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import {
  API_BASE,
  firstArray,
  getAuthHeaders,
  getStoredUser,
  request,
} from "../../utils/appHelpers";
import "./Orders.css";

function readOrders(data) {
  return firstArray(data?.data?.orders, data?.orders, data?.data?.data?.orders, data?.data);
}

function readProducts(data) {
  return firstArray(data?.data?.products, data?.products, data?.data?.data?.products, data?.data);
}

function normalizeProduct(item) {
  return {
    _id: item?._id || item?.id,
    name: item?.name || "",
    price: Number(item?.price || 0),
    is_available: item?.is_available !== false,
  };
}

function normalizeOrder(item) {
  const items = Array.isArray(item?.items)
    ? item.items.map((orderItem) => ({
        productId: orderItem?.product?._id || orderItem?.product || orderItem?.productId || "",
        productName: orderItem?.product?.name || orderItem?.name || "",
        quantity: Number(orderItem?.quantity || 0),
        price: Number(orderItem?.unit_price ?? orderItem?.price ?? orderItem?.unitPrice ?? 0),
      }))
    : [];

  const totalFromItems = items.reduce(
    (sum, orderItem) => sum + orderItem.price * orderItem.quantity,
    0
  );

  return {
    _id: item?._id || item?.id,
    orderLabel: item?.orderNumber || item?.order_number || item?._id,
    cashier:
      item?.cashier?.name ||
      item?.createdBy?.name ||
      item?.user?.name ||
      item?.customerName ||
      "",
    status: String(item?.status || "pending").toLowerCase(),
    createdAt: item?.createdAt || item?.created_at || "",
    total: Number(item?.total_amount ?? item?.total ?? item?.grandTotal ?? totalFromItems),
    items,
  };
}

function formatMoney(value) {
  return `${Number(value || 0).toFixed(2)} EGP`;
}

function formatDate(value) {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleString();
}

function isToday(value) {
  if (!value) {
    return false;
  }

  return new Date(value).toDateString() === new Date().toDateString();
}

function getNextStatus(order, isKitchenView, role) {
  if (order.status === "pending" && (isKitchenView || role === "admin")) {
    return "preparing";
  }

  if (order.status === "preparing" && (isKitchenView || role === "admin")) {
    return "ready";
  }

  if (order.status === "ready" && role !== "kitchen") {
    return "completed";
  }

  return "";
}

function getOrderTotalFromRows(rows, products) {
  return rows.reduce((sum, row) => {
    const product = products.find((item) => item._id === row.productId);
    return sum + Number(product?.price || 0) * Number(row.quantity || 0);
  }, 0);
}

const STATUS_OPTIONS = ["pending", "preparing", "ready", "completed", "cancelled"];

const Orders = () => {
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === "ar";
  const user = getStoredUser();
  const role = user?.role || "cashier";
  const isKitchenView = location.pathname.includes("/kitchen") || role === "kitchen";
  const canCreate = role === "admin" || role === "cashier";
  const canEdit = role === "admin" || role === "cashier";

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [form, setForm] = useState({
    id: "",
    items: [{ productId: "", quantity: 1 }],
  });

  const loadData = async () => {
    setLoading(true);
    setMessage("");

    try {
      const ordersData = await request(`${API_BASE}/orders`, {
        headers: getAuthHeaders(),
      });

      const nextOrders = readOrders(ordersData).map(normalizeOrder);
      setOrders(nextOrders);

      if (!isKitchenView) {
        const productsData = await request(`${API_BASE}/products`, {
          headers: getAuthHeaders(),
        });
        setProducts(readProducts(productsData).map(normalizeProduct));
      }
    } catch (error) {
      setMessage(error.message || t("orders.loadError"));
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [isKitchenView]);

  const visibleOrders = orders.filter((order) => {
    if (isKitchenView && !["pending", "preparing", "ready"].includes(order.status)) {
      return false;
    }

    const matchesSearch = `${order.orderLabel} ${order.cashier}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const todayOrders = orders.filter((order) => isToday(order.createdAt));
  const todayRevenue = todayOrders.reduce((sum, order) => sum + order.total, 0);

  const resetForm = () => {
    setForm({
      id: "",
      items: [{ productId: "", quantity: 1 }],
    });
    setShowForm(false);
  };

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (order) => {
    setForm({
      id: order._id,
      items: order.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
    });
    setShowForm(true);
  };

  const updateRow = (index, key, value) => {
    const nextItems = [...form.items];
    nextItems[index] = { ...nextItems[index], [key]: value };
    setForm({ ...form, items: nextItems });
  };

  const addRow = () => {
    setForm({
      ...form,
      items: [...form.items, { productId: "", quantity: 1 }],
    });
  };

  const removeRow = (index) => {
    const nextItems = form.items.filter((_, itemIndex) => itemIndex !== index);
    setForm({
      ...form,
      items: nextItems.length > 0 ? nextItems : [{ productId: "", quantity: 1 }],
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const cleanItems = form.items
      .filter((item) => item.productId && Number(item.quantity) > 0)
      .map((item) => ({
        product: item.productId,
        quantity: Number(item.quantity),
      }));

    if (cleanItems.length === 0) {
      setMessage(t("orders.noProducts"));
      setMessageType("error");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const url = form.id ? `${API_BASE}/orders/${form.id}` : `${API_BASE}/orders`;
      const method = form.id ? "PUT" : "POST";

      await request(url, {
        method,
        headers: getAuthHeaders(true),
        body: JSON.stringify({ items: cleanItems }),
      });

      setMessage(t("orders.saveSuccess"));
      setMessageType("success");
      resetForm();
      loadData();
    } catch (error) {
      setMessage(error.message || t("orders.saveError"));
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (orderId) => {
    if (!window.confirm(t("orders.confirmDelete"))) {
      return;
    }

    try {
      await request(`${API_BASE}/orders/${orderId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      setMessage(t("orders.deleteSuccess"));
      setMessageType("success");
      loadData();
    } catch (error) {
      setMessage(error.message || t("orders.deleteError"));
      setMessageType("error");
    }
  };

  const handleNextStatus = async (order) => {
    const nextStatus = getNextStatus(order, isKitchenView, role);

    if (!nextStatus) {
      return;
    }

    try {
      await request(`${API_BASE}/orders/${order._id}/status`, {
        method: "PATCH",
        headers: getAuthHeaders(true),
        body: JSON.stringify({ status: nextStatus }),
      });

      setMessage(t("orders.statusSuccess"));
      setMessageType("success");
      loadData();
    } catch (error) {
      setMessage(error.message || t("orders.saveError"));
      setMessageType("error");
    }
  };

  return (
    <section className="orders-page" dir={isRTL ? "rtl" : "ltr"}>
      <div className="orders-header">
        <div>
          <h1>{isKitchenView ? t("orders.kitchenTitle") : t("orders.title")}</h1>
          <p>{isKitchenView ? t("orders.kitchenSubtitle") : t("orders.subtitle")}</p>
        </div>

        <div className="orders-actions">
          {!isKitchenView && canCreate ? (
            <button className="orders-primary" onClick={openCreateForm} type="button">
              {t("orders.create")}
            </button>
          ) : null}

          <button className="orders-secondary" onClick={loadData} type="button">
            {t("common.refresh")}
          </button>
        </div>
      </div>

      {message ? (
        <div className={`alert ${messageType === "error" ? "alert-danger" : "alert-success"}`}>
          {message}
        </div>
      ) : null}

      <div className="orders-stats">
        <div className="orders-stat">
          <span>{t("orders.totalOrders")}</span>
          <strong>{orders.length}</strong>
        </div>
        <div className="orders-stat">
          <span>{t("orders.pending")}</span>
          <strong>{orders.filter((order) => order.status === "pending").length}</strong>
        </div>
        <div className="orders-stat">
          <span>{t("orders.ready")}</span>
          <strong>{orders.filter((order) => order.status === "ready").length}</strong>
        </div>
        <div className="orders-stat">
          <span>{t("orders.todayRevenue")}</span>
          <strong>{formatMoney(todayRevenue)}</strong>
        </div>
      </div>

      <div className="orders-toolbar">
        <input
          className="orders-search"
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t("orders.search")}
          value={search}
        />

        <div className="orders-tabs">
          <select
            className="orders-search"
            onChange={(event) => setStatusFilter(event.target.value)}
            value={statusFilter}
          >
            <option value="all">{t("orders.allStatus")}</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {t(`status.${status}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showForm ? (
        <div className="orders-card mb-4">
          <form className="orders-form" onSubmit={handleSubmit}>
            <div>
              <h3 className="m-0">{t("orders.formTitle")}</h3>
              <p className="mb-0">{t("orders.formHint")}</p>
            </div>

            <div className="orders-form__summary">
              <div>
                <span>{t("orders.itemCount")}</span>
                <strong>{form.items.filter((item) => item.productId).length}</strong>
              </div>
              <div>
                <span>{t("orders.total")}</span>
                <strong>{formatMoney(getOrderTotalFromRows(form.items, products))}</strong>
              </div>
            </div>

            <div className="orders-form__rows">
              {form.items.map((item, index) => {
                const product = products.find((row) => row._id === item.productId);
                const lineTotal = Number(product?.price || 0) * Number(item.quantity || 0);

                return (
                  <div className="orders-item-row" key={`${item.productId || "row"}-${index}`}>
                    <label className="orders-item-field">
                      <span>{t("orders.product")}</span>
                      <select
                        onChange={(event) => updateRow(index, "productId", event.target.value)}
                        value={item.productId}
                      >
                        <option value="">{t("orders.product")}</option>
                        {products
                          .filter((productItem) => productItem.is_available)
                          .map((productItem) => (
                            <option key={productItem._id} value={productItem._id}>
                              {productItem.name}
                            </option>
                          ))}
                      </select>
                    </label>

                    <label className="orders-item-field">
                      <span>{t("orders.quantity")}</span>
                      <input
                        min="1"
                        onChange={(event) => updateRow(index, "quantity", event.target.value)}
                        type="number"
                        value={item.quantity}
                      />
                    </label>

                    <div className="orders-item-meta">
                      <span>{t("orders.unitPrice")}</span>
                      <strong>{formatMoney(product?.price || 0)}</strong>
                    </div>

                    <div className="orders-item-meta">
                      <span>{t("orders.lineTotal")}</span>
                      <strong>{formatMoney(lineTotal)}</strong>
                    </div>

                    <button className="orders-item-remove" onClick={() => removeRow(index)} type="button">
                      x
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="orders-form__actions">
              <button className="orders-secondary" onClick={addRow} type="button">
                {t("orders.addItem")}
              </button>
              <button className="orders-secondary" onClick={resetForm} type="button">
                {t("common.cancel")}
              </button>
              <button className="orders-primary" disabled={saving} type="submit">
                {saving ? "..." : t("common.save")}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <div className="orders-card">
        {loading ? (
          <div className="orders-empty">{t("orders.loading")}</div>
        ) : visibleOrders.length === 0 ? (
          <div className="orders-empty">
            <p>{t("orders.empty")}</p>
            <span>{t("orders.emptyHint")}</span>
          </div>
        ) : (
          <div className="orders-table-wrap">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>{t("orders.order")}</th>
                  <th>{t("orders.cashier")}</th>
                  <th>{t("orders.items")}</th>
                  <th>{t("orders.total")}</th>
                  <th>{t("orders.status")}</th>
                  <th>{t("orders.createdAt")}</th>
                  <th>{t("orders.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {visibleOrders.map((order) => (
                  <tr key={order._id}>
                    <td>{order.orderLabel}</td>
                    <td>{order.cashier || "-"}</td>
                    <td>{order.items.length}</td>
                    <td>{formatMoney(order.total)}</td>
                    <td>
                      <span className={`orders-status-badge orders-status-badge--${order.status}`}>
                        {t(`status.${order.status}`, order.status)}
                      </span>
                    </td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>
                      <div className="orders-actions-cell">
                        {!isKitchenView && canEdit && order.status === "pending" ? (
                          <button
                            className="orders-action-btn"
                            onClick={() => openEditForm(order)}
                            type="button"
                          >
                            {t("common.edit")}
                          </button>
                        ) : null}

                        {canEdit && order.status === "pending" ? (
                          <button
                            className="orders-action-btn orders-action-btn--danger"
                            onClick={() => handleDelete(order._id)}
                            type="button"
                          >
                            {t("common.delete")}
                          </button>
                        ) : null}

                        {getNextStatus(order, isKitchenView, role) ? (
                          <button
                            className="orders-action-btn orders-action-btn--primary"
                            onClick={() => handleNextStatus(order)}
                            type="button"
                          >
                            {t("orders.next")}
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

export default Orders;
