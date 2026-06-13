import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  API_BASE,
  firstArray,
  getAuthHeaders,
  getStoredUser,
  request,
} from "../../utils/appHelpers";
import "./Inventory.css";

function readInventory(data) {
  return firstArray(data?.data?.data, data?.data?.inventory, data?.inventory, data?.data);
}

function normalizeItem(item) {
  const product = item?.product || item?.productId || {};
  const category = product?.category || item?.category || {};
  const quantity = Number(item?.quantity ?? item?.stock ?? item?.currentStock ?? 0);
  const threshold = Number(item?.low_stock_threshold ?? item?.threshold ?? 10);

  return {
    _id: item?._id || product?._id,
    productId: product?._id || item?.productId || item?.product,
    productName: product?.name || item?.productName || "",
    categoryName: category?.name || item?.categoryName || "",
    quantity,
    threshold,
  };
}

function getState(item) {
  if (item.quantity <= 0) {
    return "out";
  }

  if (item.quantity <= item.threshold) {
    return "low";
  }

  return "healthy";
}

const Inventory = () => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === "ar";
  const currentUser = getStoredUser();
  const canManage = currentUser?.role === "admin" || currentUser?.role === "manager";

  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [selectedItem, setSelectedItem] = useState(null);
  const [restockQty, setRestockQty] = useState("");
  const [saving, setSaving] = useState(false);

  const loadInventory = async () => {
    setLoading(true);
    setMessage("");

    try {
      const data = await request(`${API_BASE}/inventory`, {
        headers: getAuthHeaders(),
      });

      setInventory(readInventory(data).map(normalizeItem));
    } catch (error) {
      setMessage(error.message || t("inventory.loadError"));
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const visibleInventory = inventory.filter((item) => {
    const value = search.toLowerCase();
    const matchesSearch = `${item.productName} ${item.categoryName}`.toLowerCase().includes(value);
    const itemState = getState(item);
    const matchesFilter = filter === "all" || itemState === filter;

    return matchesSearch && matchesFilter;
  });

  const lowStockItems = inventory.filter((item) => getState(item) === "low" || getState(item) === "out");
  const totalUnits = inventory.reduce((total, item) => total + item.quantity, 0);

  const handleRestock = async (event) => {
    event.preventDefault();

    if (!selectedItem || !restockQty) {
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      await request(`${API_BASE}/inventory/restock`, {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          productId: selectedItem.productId,
          quantity: Number(restockQty),
        }),
      });

      setMessage(t("inventory.saveSuccess"));
      setMessageType("success");
      setSelectedItem(null);
      setRestockQty("");
      loadInventory();
    } catch (error) {
      setMessage(error.message || t("inventory.saveError"));
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="inventory-page" dir={isRTL ? "rtl" : "ltr"}>
      <div className="inventory-header">
        <div>
          <h1>{t("inventory.title")}</h1>
          <p>{t("inventory.subtitle")}</p>
        </div>

        <span className={`inventory-access__badge ${canManage ? "can-manage" : ""}`}>
          {canManage ? t("inventory.canManage") : t("inventory.viewOnly")}
        </span>
      </div>

      {message ? (
        <div className={`alert ${messageType === "error" ? "alert-danger" : "alert-success"}`}>
          {message}
        </div>
      ) : null}

      {lowStockItems.length > 0 ? (
        <div className="inventory-alert">
          <div>
            <strong>{t("inventory.alertTitle")}</strong>
            <p>{t("inventory.alertMessage", { count: lowStockItems.length })}</p>
          </div>
        </div>
      ) : null}

      <div className="inventory-stats">
        <div className="inventory-stat">
          <span>{t("inventory.totalProducts")}</span>
          <strong>{inventory.length}</strong>
        </div>
        <div className="inventory-stat">
          <span>{t("inventory.totalUnits")}</span>
          <strong>{totalUnits}</strong>
        </div>
        <div className="inventory-stat">
          <span>{t("inventory.lowStock")}</span>
          <strong>{inventory.filter((item) => getState(item) === "low").length}</strong>
        </div>
        <div className="inventory-stat">
          <span>{t("inventory.outOfStock")}</span>
          <strong>{inventory.filter((item) => getState(item) === "out").length}</strong>
        </div>
      </div>

      <div className="inventory-toolbar">
        <input
          className="inventory-search"
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t("inventory.search")}
          value={search}
        />

        <select className="inventory-filter" onChange={(event) => setFilter(event.target.value)} value={filter}>
          <option value="all">{t("inventory.allStates")}</option>
          <option value="healthy">{t("status.healthy")}</option>
          <option value="low">{t("status.low")}</option>
          <option value="out">{t("status.out")}</option>
        </select>
      </div>

      {selectedItem ? (
        <div className="inventory-card mb-4">
          <form className="inventory-form" onSubmit={handleRestock}>
            <div className="inventory-form__summary">
              <div>
                <span>{t("inventory.product")}</span>
                <strong>{selectedItem.productName || t("inventory.product")}</strong>
              </div>
              <div>
                <span>{t("inventory.currentStock")}</span>
                <strong>{selectedItem.quantity}</strong>
              </div>
            </div>

            <label>
              <span>{t("inventory.restockQty")}</span>
              <input
                min="1"
                onChange={(event) => setRestockQty(event.target.value)}
                type="number"
                value={restockQty}
              />
            </label>

            <div className="inventory-form__actions">
              <button
                className="inventory-secondary"
                onClick={() => {
                  setSelectedItem(null);
                  setRestockQty("");
                }}
                type="button"
              >
                {t("common.cancel")}
              </button>
              <button className="inventory-primary" disabled={saving} type="submit">
                {saving ? "..." : t("common.save")}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <div className="inventory-card">
        {loading ? (
          <div className="inventory-empty">{t("inventory.loading")}</div>
        ) : visibleInventory.length === 0 ? (
          <div className="inventory-empty">
            <p>{t("inventory.empty")}</p>
            <span>{t("inventory.emptyHint")}</span>
          </div>
        ) : (
          <div className="inventory-table-wrap">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>{t("inventory.product")}</th>
                  <th>{t("inventory.category")}</th>
                  <th>{t("inventory.stock")}</th>
                  <th>{t("inventory.threshold")}</th>
                  <th>{t("inventory.status")}</th>
                  <th>{t("inventory.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {visibleInventory.map((item) => {
                  const itemState = getState(item);

                  return (
                    <tr key={item._id}>
                      <td>{item.productName || t("inventory.product")}</td>
                      <td>{item.categoryName || "-"}</td>
                      <td>{item.quantity}</td>
                      <td>{item.threshold}</td>
                      <td>{t(`status.${itemState}`)}</td>
                      <td>
                        <div className="inventory-actions-cell">
                          {canManage ? (
                            <button
                              className="inventory-restock-btn"
                              onClick={() => setSelectedItem(item)}
                              type="button"
                            >
                              {t("inventory.restock")}
                            </button>
                          ) : (
                            "-"
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

export default Inventory;
