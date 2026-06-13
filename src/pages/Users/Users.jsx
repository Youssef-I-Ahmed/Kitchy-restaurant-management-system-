import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import "./Users.css";
import { API_BASE, getAuthHeaders, request } from "../../utils/appHelpers";

const SearchIcon = () => (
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
    <circle cx="11" cy="11" r="8" />
    <path d="M21 21l-4.35-4.35" />
  </svg>
);

const PlusIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="15"
    height="15"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
  >
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const EmptyIcon = () => (
  <svg
    viewBox="0 0 64 64"
    width="56"
    height="56"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
  >
    <circle cx="32" cy="32" r="26" />
    <path d="M24 24a8 8 0 0 1 16 0c0 6-8 10-8 10M32 46v2" />
  </svg>
);

const EditIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="14"
    height="14"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const DeleteIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="14"
    height="14"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4h6v2" />
  </svg>
);

const ROLE_OPTIONS = ["admin", "manager", "cashier", "kitchen"];

const Users = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === "ar";

  const [users, setUsers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchUsers = async () => {
    try {
      const data = await request(`${API_BASE}/users`, {
        headers: getAuthHeaders(),
      });
      const usersList = data?.data?.users || [];
      setUsers(usersList);
      setFiltered(usersList);
    } catch (error) {
      console.error("Failed to fetch users", error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    let result = users;

    if (search) {
      result = result.filter((user) =>
        user.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (roleFilter !== "all") {
      result = result.filter((user) => user.role === roleFilter);
    }

    if (statusFilter === "active") {
      result = result.filter((user) => user.is_active !== false);
    } else if (statusFilter === "inactive") {
      result = result.filter((user) => user.is_active === false);
    }

    setFiltered(result);
  }, [search, roleFilter, statusFilter, users]);

  const handleDelete = async (id) => {
    if (!window.confirm(t("users.confirmDelete"))) {
      return;
    }

    try {
      await request(`${API_BASE}/users/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      fetchUsers();
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  const getRoleLabel = (role) => t(`roles.${role}`, role);

  return (
    <div dir={isRTL ? "rtl" : "ltr"}>
      <div className="users-header">
        <h1>{t("users.title")}</h1>

        <button
          className="btn btn--primary"
          onClick={() => navigate("/dashboard/register")}
        >
          <PlusIcon />
          {t("users.addUser")}
        </button>
      </div>

      <div className="users-controls">
        <div className="users-search-wrap">
          <SearchIcon />
          <input
            placeholder={t("users.searchPlaceholder")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
          <option value="all">{t("users.allRoles")}</option>
          {ROLE_OPTIONS.map((role) => (
            <option key={role} value={role}>
              {getRoleLabel(role)}
            </option>
          ))}
        </select>

        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="all">{t("users.allStatus")}</option>
          <option value="active">{t("status.active")}</option>
          <option value="inactive">{t("status.inactive")}</option>
        </select>
      </div>

      <div className="users-table-wrap">
        <table className="users-table">
          <thead>
            <tr>
              <th>{t("users.name")}</th>
              <th>{t("users.email")}</th>
              <th>{t("users.role")}</th>
              <th>{t("users.status")}</th>
              <th>{t("users.actions")}</th>
            </tr>
          </thead>

          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <div className="users-empty">
                    <EmptyIcon />
                    <p>{t("users.noResults")}</p>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((user) => {
                const isActive = user.is_active !== false;

                return (
                  <tr key={user._id} className={isActive ? "" : "row--inactive"}>
                    <td>
                      <div className="user-name">{user.name}</div>
                    </td>

                    <td>
                      <div className="user-email">{user.email}</div>
                    </td>

                    <td>
                      <span className={`badge-role badge-role--${user.role}`}>
                        {getRoleLabel(user.role)}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`badge-status badge-status--${isActive ? "active" : "inactive"}`}
                      >
                        {isActive ? t("status.active") : t("status.inactive")}
                      </span>
                    </td>

                    <td className="actions">
                      <button
                        className="btn btn--ghost btn--icon"
                        title={t("common.edit")}
                        onClick={() => navigate(`/dashboard/users/${user._id}`)}
                      >
                        <EditIcon />
                      </button>

                      <button
                        className="btn btn--danger btn--icon"
                        title={t("common.delete")}
                        onClick={() => handleDelete(user._id)}
                      >
                        <DeleteIcon />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Users;
