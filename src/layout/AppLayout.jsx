import React, { useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar/Sidebar";
import Topbar from "../components/Topbar/Topbar";
import { getStoredUser } from "../utils/appHelpers";

const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = getStoredUser();

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="dashboard-layout">
      <Sidebar
        user={user}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className="dashboard-content">
        <Topbar user={user} setSidebarOpen={setSidebarOpen} />

        <div className="dashboard-main">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AppLayout;
