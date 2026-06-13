import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  API_BASE,
  firstArray,
  getAuthHeaders,
  request,
} from "../../utils/appHelpers";
import "./Categories.css";

function getParentId(item) {
  return item?.parent?._id || item?.parent || item?.parentCategory?._id || item?.parentCategory || "";
}

function getParentName(item) {
  return item?.parent?.name || item?.parentCategory?.name || "";
}

function getProductCount(item) {
  return Number(
    item?.productsCount ??
      item?.products_count ??
      item?.count ??
      item?.productCount ??
      (Array.isArray(item?.products) ? item.products.length : 0)
  );
}

function buildTree(items) {
  const map = {};
  const roots = [];

  items.forEach((item) => {
    map[item._id] = {
      ...item,
      parentId: getParentId(item),
      parentName: getParentName(item),
      productCount: getProductCount(item),
      children: [],
    };
  });

  Object.values(map).forEach((item) => {
    if (item.parentId && map[item.parentId]) {
      map[item.parentId].children.push(item);
    } else {
      roots.push(item);
    }
  });

  return roots;
}

function addDetails(items, parentName = "", currentPath = "") {
  return items.map((item) => {
    const path = currentPath ? `${currentPath} / ${item.name}` : item.name;

    return {
      ...item,
      parentName: item.parentName || parentName,
      path,
      children: addDetails(item.children || [], item.name, path),
    };
  });
}

function flattenCategories(items) {
  let list = [];

  items.forEach((item) => {
    list.push(item);
    list = list.concat(flattenCategories(item.children || []));
  });

  return list;
}

function normalizeCategories(data) {
  const list = firstArray(data?.data?.categories, data?.categories, data?.data?.data?.categories, data?.data);

  if (list.length === 0) {
    return [];
  }

  const hasChildren = list.some((item) => Array.isArray(item?.children) && item.children.length > 0);
  const tree = hasChildren ? list : buildTree(list);

  return addDetails(tree);
}

const Categories = () => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === "ar";

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [form, setForm] = useState({
    id: "",
    name: "",
    parent: "",
  });

  const loadCategories = async () => {
    setLoading(true);
    setMessage("");

    try {
      const data = await request(`${API_BASE}/categories`, {
        headers: getAuthHeaders(),
      });
      setCategories(normalizeCategories(data));
    } catch (error) {
      setMessage(error.message || t("categories.loadError"));
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const flatCategories = flattenCategories(categories);
  const visibleCategories = flatCategories.filter((item) => {
    const value = search.trim().toLowerCase();

    if (!value) {
      return true;
    }

    return `${item.name} ${item.path}`.toLowerCase().includes(value);
  });

  const stats = {
    all: flatCategories.length,
    roots: flatCategories.filter((item) => !item.parentId).length,
    leaves: flatCategories.filter((item) => (item.children || []).length === 0).length,
    linked: flatCategories.filter((item) => item.productCount > 0).length,
  };

  const resetForm = () => {
    setForm({ id: "", name: "", parent: "" });
    setShowForm(false);
  };

  const openCreateForm = () => {
    setForm({ id: "", name: "", parent: "" });
    setShowForm(true);
  };

  const openEditForm = (category) => {
    setForm({
      id: category._id,
      name: category.name || "",
      parent: category.parentId || "",
    });
    setShowForm(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const url = form.id ? `${API_BASE}/categories/${form.id}` : `${API_BASE}/categories`;
      const method = form.id ? "PUT" : "POST";

      await request(url, {
        method,
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          name: form.name.trim(),
          parent: form.parent || null,
        }),
      });

      setMessage(t("categories.saveSuccess"));
      setMessageType("success");
      resetForm();
      loadCategories();
    } catch (error) {
      setMessage(error.message || t("categories.saveError"));
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t("categories.confirmDelete"))) {
      return;
    }

    try {
      await request(`${API_BASE}/categories/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      setMessage(t("categories.deleteSuccess"));
      setMessageType("success");
      loadCategories();
    } catch (error) {
      setMessage(error.message || t("categories.deleteError"));
      setMessageType("error");
    }
  };

  return (
    <section className="categories-page" dir={isRTL ? "rtl" : "ltr"}>
      <div className="categories-hero">
        <div>
          <h1>{t("categories.title")}</h1>
          <p>{t("categories.subtitle")}</p>
        </div>

        <button className="categories-primary" onClick={openCreateForm} type="button">
          {t("categories.add")}
        </button>
      </div>

      {message ? (
        <div className={`categories-banner categories-banner--${messageType}`}>
          {message}
        </div>
      ) : null}

      <div className="categories-stats">
        <div className="categories-stat">
          <span>{t("categories.allCategories")}</span>
          <strong>{stats.all}</strong>
        </div>
        <div className="categories-stat">
          <span>{t("categories.rootGroups")}</span>
          <strong>{stats.roots}</strong>
        </div>
        <div className="categories-stat">
          <span>{t("categories.leafNodes")}</span>
          <strong>{stats.leaves}</strong>
        </div>
        <div className="categories-stat">
          <span>{t("categories.linkedNodes")}</span>
          <strong>{stats.linked}</strong>
        </div>
      </div>

      <div className="categories-card">
        <div className="categories-toolbar">
          <div className="categories-toolbar__copy">
            <h2>{t("categories.title")}</h2>
            <p>{t("categories.subtitle")}</p>
          </div>

          <input
            className="categories-search"
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("categories.search")}
            value={search}
          />
        </div>
      </div>

      <div className="categories-card">
        <div className="categories-card__header">
          <div>
            <span className="categories-card__eyebrow">{t("categories.title")}</span>
            <h2>
              {showForm
                ? form.id
                  ? t("categories.editTitle")
                  : t("categories.createTitle")
                : t("categories.title")}
            </h2>
            <p>
              {showForm
                ? form.id
                  ? t("categories.editHint")
                  : t("categories.createHint")
                : t("categories.subtitle")}
            </p>
          </div>
          <span className="categories-card__count">{visibleCategories.length}</span>
        </div>

        {loading ? (
          <div className="categories-empty categories-empty--loading">
            {t("categories.loading")}
          </div>
        ) : visibleCategories.length === 0 ? (
          <div className="categories-empty">
            <p>{t("categories.empty")}</p>
            <span>{t("categories.emptyHint")}</span>
          </div>
        ) : (
          <div className="categories-table-wrap">
            <table className="categories-table">
              <thead>
                <tr>
                  <th>{t("categories.name")}</th>
                  <th>{t("categories.parent")}</th>
                  <th>{t("categories.products")}</th>
                  <th>{t("categories.path")}</th>
                  <th>{t("categories.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {visibleCategories.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <div className="categories-table__category">
                        <strong>{item.name}</strong>
                        <span>{item.path}</span>
                      </div>
                    </td>
                    <td>{item.parentName || t("categories.noParent")}</td>
                    <td>{item.productCount}</td>
                    <td>{item.path}</td>
                    <td>
                      <div className="categories-table__actions">
                        <button
                          className="categories-secondary"
                          onClick={() => openEditForm(item)}
                          type="button"
                        >
                          {t("common.edit")}
                        </button>
                        <button
                          className="categories-primary"
                          onClick={() => handleDelete(item._id)}
                          type="button"
                        >
                          {t("common.delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm ? (
        <div className="categories-modal-backdrop">
          <div className="categories-modal">
            <div className="categories-modal__header">
              <div>
                <h2>{form.id ? t("categories.editTitle") : t("categories.createTitle")}</h2>
                <p>{form.id ? t("categories.editHint") : t("categories.createHint")}</p>
              </div>

              <button className="categories-modal__close" onClick={resetForm} type="button">
                X
              </button>
            </div>

            <form className="categories-form" onSubmit={handleSubmit}>
              <div className="categories-field">
                <label htmlFor="category-name">{t("categories.name")}</label>
                <input
                  id="category-name"
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  value={form.name}
                />
              </div>

              <div className="categories-field">
                <label htmlFor="category-parent">{t("categories.parent")}</label>
                <select
                  id="category-parent"
                  onChange={(event) => setForm({ ...form, parent: event.target.value })}
                  value={form.parent}
                >
                  <option value="">{t("categories.noParent")}</option>
                  {flatCategories
                    .filter((item) => item._id !== form.id)
                    .map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.path}
                      </option>
                    ))}
                </select>
              </div>

              <div className="categories-modal__actions">
                <button className="categories-secondary" onClick={resetForm} type="button">
                  {t("common.cancel")}
                </button>
                <button className="categories-primary" disabled={saving} type="submit">
                  {saving ? "..." : t("common.save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default Categories;
