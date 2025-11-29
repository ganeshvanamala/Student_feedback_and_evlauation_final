import React from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";
import AdminTopbar from "../components/AdminTopbar";
import "../styles/admin.css";

function AdminPage() {
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    // Redirect to dashboard if on /admin
    if (location.pathname === "/admin") {
      navigate("/admin/dashboard");
    }
  }, [location.pathname, navigate]);

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-right">
        <AdminTopbar />
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default AdminPage;
