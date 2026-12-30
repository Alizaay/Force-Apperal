import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CategoriesTab from "../../components/admin/CategoriesTab";
import ProductsTab from "../../components/admin/ProductsTab";
import HomeTab from "../../components/admin/HomeTab";
import { fetchAdminMe, logoutAdmin } from "../../services/api";

const tabs = [
  { id: "categories", label: "Categories" },
  { id: "products", label: "Products" },
  { id: "home", label: "Home Page" },
];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [tab, setTab] = useState("categories");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAdminMe()
      .then(setAdmin)
      .catch(() => navigate("/admin/login", { replace: true }));
  }, [navigate]);

  const onLogout = async () => {
    try {
      await logoutAdmin();
    } catch (err) {
      setError(err.message);
    }
    navigate("/admin/login", { replace: true });
  };

  if (!admin) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f4f4f4" }}>
        Checking admin session…
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f4f4f4" }}>
      <header style={{ background: "#111", color: "#fff", padding: "16px 24px", display: "flex", justifyContent: "space-between", gap: "16px", alignItems: "center", flexWrap: "wrap" }}>
        <div>
          <div style={{ color: "#e1811f", fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase", fontWeight: 700 }}>GillTradeCorp Admin</div>
          <strong>Catalog dashboard</strong>
        </div>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <span style={{ fontSize: "13px", color: "#ddd" }}>{admin.email}</span>
          <Link to="/" style={{ color: "#fff", fontSize: "13px" }}>View site</Link>
          <button type="button" onClick={onLogout} style={{ background: "#e1811f", color: "#fff", border: "none", borderRadius: "6px", height: "34px", padding: "0 12px", cursor: "pointer" }}>
            Log out
          </button>
        </div>
      </header>

      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "24px" }}>
        <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              style={{
                height: "38px",
                padding: "0 14px",
                borderRadius: "999px",
                border: tab === item.id ? "1px solid #e1811f" : "1px solid #d8d2ca",
                background: tab === item.id ? "#e1811f" : "#fff",
                color: tab === item.id ? "#fff" : "#111",
                cursor: "pointer",
                fontWeight: 700,
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {error && <p style={{ color: "#b42318" }}>{error}</p>}
        {tab === "categories" && <CategoriesTab />}
        {tab === "products" && <ProductsTab />}
        {tab === "home" && <HomeTab />}
      </div>

      <style>{`
        @media (max-width: 900px) {
          .admin-split {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
