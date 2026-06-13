import { createBrowserRouter, Navigate } from "react-router-dom";

import Login from "../pages/Login/Login";
import Users from "../pages/Users/Users.jsx";
import Register from "../pages/Register/Register.jsx";
import Dashboard from "../pages/Dashboard/Dashboard";
import NotFound from "../pages/NotFound/NotFound";
import ProtectedRoute from "../utils/ProtectedRoute";
import AppLayout from "../layout/AppLayout";
import UserProfile from "../pages/Users/UserProfile";
import ChangePassword from "../pages/ChangePassword/ChangePassword";
import Categories from "../pages/Categories/Categories";
import Products from "../pages/Products/Products";
import Inventory from "../pages/Inventory/Inventory";
import Orders from "../pages/Orders/Orders";

const Router = createBrowserRouter([
  {
    path: "/",
    children: [
      {
        index: true,
        element: localStorage.getItem("token") ? <Navigate to="/dashboard" replace /> : <Login />,
      },

      {
        path: "dashboard",
        element: (
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        ),
        children: [
          { index: true, element: <Dashboard /> },
          { path: "categories", element: <Categories /> },
          { path: "products", element: <Products /> },
          { path: "orders", element: <Orders /> },
          { path: "inventory", element: <Inventory /> },
          { path: "kitchen", element: <Orders /> },
          { path: "users", element: <Users /> },
          { path: "users/:id", element: <UserProfile /> },
          { path: "register", element: <Register /> },
          { path: "profile", element: <UserProfile /> },
        ],
      },
      {
        path: "change-password",
        element: (
          <ProtectedRoute>
            <ChangePassword />
          </ProtectedRoute>
        ),
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default Router;
