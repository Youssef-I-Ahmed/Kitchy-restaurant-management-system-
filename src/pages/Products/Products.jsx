import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  API_BASE,
  firstArray,
  getAuthHeaders,
  getStoredUser,
  request,
} from "../../utils/appHelpers";
import "./Products.css";

function getParentId(item) {
  return item?.parent?._id || item?.parent || item?.parentCategory?._id || item?.parentCategory || "";
}

function buildCategoryTree(items) {
  const map = {};
  const roots = [];

  items.forEach((item) => {
    map[item._id] = { ...item, children: [] };
  });

  Object.values(map).forEach((item) => {
    const parentId = getParentId(item);

    if (parentId && map[parentId]) {
      map[parentId].children.push(item);
    } else {
      roots.push(item);
    }
  });

  return roots;
}

function flattenCategories(items, path = "") {
  let list = [];

  items.forEach((item) => {
    const nextPath = path ? `${path} / ${item.name}` : item.name;
    list.push({ ...item, path: nextPath });
    list = list.concat(flattenCategories(item.children || [], nextPath));
  });

  return list;
}

function readProducts(data) {
  return firstArray(data?.data?.products, data?.products, data?.data?.data?.products, data?.data);
}

function readCategories(data) {
  const list = firstArray(data?.data?.categories, data?.categories, data?.data?.data?.categories, data?.data);
  const hasChildren = list.some((item) => Array.isArray(item?.children) && item.children.length > 0);
  const tree = hasChildren ? list : buildCategoryTree(list);
  return flattenCategories(tree);
}

function normalizeProduct(item) {
  return {
    _id: item?._id || item?.id,
    name: item?.name || "",
    categoryId: item?.category?._id || item?.category || "",
    categoryName: item?.category?.name || item?.categoryName || "",
    price: Number(item?.price || 0),
    cost: Number(item?.cost ?? item?.price ?? 0),
    description: item?.description || "",
    is_available: item?.is_available !== false,
  };
}

function formatMoney(value) {
  return `${Number(value || 0).toFixed(2)} EGP`;
}

const Products = () => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === "ar";
  const currentUser = getStoredUser();
  const canManage = currentUser?.role === "admin" || currentUser?.role === "manager";

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [form, setForm] = useState({
    id: "",
    name: "",
    category: "",
    price: "",
    cost: "",
    description: "",
    is_available: true,
  });

  const loadData = async () => {
    setLoading(true);
    setMessage("");

    try {
      const productsData = await request(`${API_BASE}/products`, {
        headers: getAuthHeaders(),
      });

      const categoriesData = await request(`${API_BASE}/categories`, {
        headers: getAuthHeaders(),
      });

      setProducts(readProducts(productsData).map(normalizeProduct));
      setCategories(readCategories(categoriesData));
    } catch (error) {
      setMessage(error.message || t("products.loadError"));
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const visibleProducts = products.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "all" || item.categoryId === categoryFilter;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "available" && item.is_available) ||
      (statusFilter === "unavailable" && !item.is_available);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const averagePrice =
    products.length === 0
      ? 0
      : products.reduce((total, item) => total + item.price, 0) / products.length;
  const usedCategories = [];

  products.forEach((item) => {
    if (item.categoryId && !usedCategories.includes(item.categoryId)) {
      usedCategories.push(item.categoryId);
    }
  });

  const resetForm = () => {
    setForm({
      id: "",
      name: "",
      category: "",
      price: "",
      cost: "",
      description: "",
      is_available: true,
    });
    setShowForm(false);
  };

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setForm({
      id: product._id,
      name: product.name,
      category: product.categoryId,
      price: String(product.price),
      cost: String(product.cost),
      description: product.description,
      is_available: product.is_available,
    });
    setShowForm(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setMessage("");

    try {
      const url = form.id ? `${API_BASE}/products/${form.id}` : `${API_BASE}/products`;
      const method = form.id ? "PUT" : "POST";

      await request(url, {
        method,
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          name: form.name.trim(),
          category: form.category || null,
          price: Number(form.price || 0),
          cost: Number(form.cost || form.price || 0),
          description: form.description.trim(),
          is_available: form.is_available,
        }),
      });

      setMessage(t("products.saveSuccess"));
      setMessageType("success");
      resetForm();
      loadData();
    } catch (error) {
      setMessage(error.message || t("products.saveError"));
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t("products.confirmDelete"))) {
      return;
    }

    try {
      await request(`${API_BASE}/products/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      setMessage(t("products.deleteSuccess"));
      setMessageType("success");
      loadData();
    } catch (error) {
      setMessage(error.message || t("products.deleteError"));
      setMessageType("error");
    }
  };

  return (
    <section className="products-page" dir={isRTL ? "rtl" : "ltr"}>
      <div className="products-header">
        <div>
          <h1>{t("products.title")}</h1>
          <p>{t("products.subtitle")}</p>
        </div>

        <div className="products-access">
          <span className={`products-access__badge ${canManage ? "can-manage" : ""}`}>
            {canManage ? t("products.canManage") : t("products.viewOnly")}
          </span>

          {canManage ? (
            <button className="products-primary" onClick={openCreateForm} type="button">
              {t("products.add")}
            </button>
          ) : null}
        </div>
      </div>

      {message ? (
        <div className={`alert ${messageType === "error" ? "alert-danger" : "alert-success"}`}>
          {message}
        </div>
      ) : null}

      <div className="products-stats">
        <div className="products-stat">
          <span>{t("products.total")}</span>
          <strong>{products.length}</strong>
        </div>
        <div className="products-stat">
          <span>{t("products.average")}</span>
          <strong>{formatMoney(averagePrice)}</strong>
        </div>
        <div className="products-stat">
          <span>{t("products.categories")}</span>
          <strong>{usedCategories.length}</strong>
        </div>
        <div className="products-stat">
          <span>{t("products.availableNow")}</span>
          <strong>{products.filter((item) => item.is_available).length}</strong>
        </div>
      </div>

      <div className="products-filters-wrap">
        <div className="products-filters">
          <input
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("products.search")}
            value={search}
          />

          <select onChange={(event) => setCategoryFilter(event.target.value)} value={categoryFilter}>
            <option value="all">{t("products.allCategories")}</option>
            {categories.map((item) => (
              <option key={item._id} value={item._id}>
                {item.path}
              </option>
            ))}
          </select>

          <select onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
            <option value="all">{t("products.allStatus")}</option>
            <option value="available">{t("status.available")}</option>
            <option value="unavailable">{t("status.unavailable")}</option>
          </select>
        </div>
      </div>

      {showForm ? (
        <div className="products-card mb-4">
          <form className="products-form" onSubmit={handleSubmit}>
            <div>
              <h3 className="m-0">{t("products.formTitle")}</h3>
              <p className="mb-0">{t("products.formHint")}</p>
            </div>

            <label>
              <span>{t("products.name")}</span>
              <input
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder={t("products.namePlaceholder")}
                value={form.name}
              />
            </label>

            <label>
              <span>{t("products.category")}</span>
              <select
                onChange={(event) => setForm({ ...form, category: event.target.value })}
                value={form.category}
              >
                <option value="">{t("products.noCategory")}</option>
                {categories.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.path}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>{t("products.price")}</span>
              <input
                onChange={(event) => setForm({ ...form, price: event.target.value })}
                type="number"
                value={form.price}
              />
            </label>

            <label>
              <span>{t("products.cost")}</span>
              <input
                onChange={(event) => setForm({ ...form, cost: event.target.value })}
                type="number"
                value={form.cost}
              />
            </label>

            <label>
              <span>{t("products.description")}</span>
              <textarea
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                placeholder={t("products.descriptionPlaceholder")}
                value={form.description}
              />
            </label>

            <label>
              <span>{t("products.status")}</span>
              <select
                onChange={(event) =>
                  setForm({ ...form, is_available: event.target.value === "available" })
                }
                value={form.is_available ? "available" : "unavailable"}
              >
                <option value="available">{t("status.available")}</option>
                <option value="unavailable">{t("status.unavailable")}</option>
              </select>
            </label>

            <div className="products-form__actions">
              <button className="products-secondary" onClick={resetForm} type="button">
                {t("common.cancel")}
              </button>
              <button className="products-primary" disabled={saving} type="submit">
                {saving ? "..." : t("common.save")}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <div className="products-card">
        {loading ? (
          <div className="products-empty">{t("products.loading")}</div>
        ) : visibleProducts.length === 0 ? (
          <div className="products-empty">
            <p>{t("products.empty")}</p>
            <span>{t("products.emptyHint")}</span>
          </div>
        ) : (
          <div className="products-table-wrap">
            <table className="products-table">
              <thead>
                <tr>
                  <th>{t("products.name")}</th>
                  <th>{t("products.category")}</th>
                  <th>{t("products.cost")}</th>
                  <th>{t("products.price")}</th>
                  <th>{t("products.status")}</th>
                  <th>{t("products.description")}</th>
                  <th>{t("products.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {visibleProducts.map((item) => (
                  <tr key={item._id}>
                    <td>{item.name}</td>
                    <td>{item.categoryName || t("products.noCategory")}</td>
                    <td>{formatMoney(item.cost)}</td>
                    <td>{formatMoney(item.price)}</td>
                    <td>{item.is_available ? t("status.available") : t("status.unavailable")}</td>
                    <td>{item.description || t("products.noDescription")}</td>
                    <td>
                      {canManage ? (
                        <div className="d-flex gap-2 flex-wrap">
                          <button
                            className="products-secondary"
                            onClick={() => openEditForm(item)}
                            type="button"
                          >
                            {t("common.edit")}
                          </button>
                          <button
                            className="products-primary"
                            onClick={() => handleDelete(item._id)}
                            type="button"
                          >
                            {t("common.delete")}
                          </button>
                        </div>
                      ) : (
                        "-"
                      )}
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

export default Products;
