import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchAdminMe, loginAdmin } from "../../services/api";

const AdminLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAdminMe()
      .then(() => navigate("/admin", { replace: true }))
      .catch(() => {});
  }, [navigate]);

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await loginAdmin(email.trim(), password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f4f4f4", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div style={{ width: "100%", maxWidth: "420px", background: "#fff", borderRadius: "16px", padding: "36px 32px", boxShadow: "0 16px 40px rgba(0,0,0,0.08)", border: "1px solid #ece7df" }}>
        <p style={{ margin: "0 0 8px 0", color: "#e1811f", fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase", fontWeight: 700 }}>
          GillTradeCorp Admin
        </p>
        <h1 style={{ margin: "0 0 8px 0", fontSize: "28px", fontWeight: 900, color: "#111" }}>Sign in</h1>
        <p style={{ margin: "0 0 24px 0", color: "#777", fontSize: "14px", lineHeight: 1.6 }}>
          Admin access only. Use the account created during Namecheap setup.
        </p>

        <form onSubmit={onSubmit}>
          <label style={{ display: "block", marginBottom: "14px" }}>
            <span style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "6px", color: "#333" }}>Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="username"
              style={{ width: "100%", height: "44px", border: "1px solid #d8d2ca", borderRadius: "8px", padding: "0 12px", boxSizing: "border-box" }}
            />
          </label>

          <label style={{ display: "block", marginBottom: "18px" }}>
            <span style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "6px", color: "#333" }}>Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              autoComplete="current-password"
              style={{ width: "100%", height: "44px", border: "1px solid #d8d2ca", borderRadius: "8px", padding: "0 12px", boxSizing: "border-box" }}
            />
          </label>

          {error && (
            <p style={{ color: "#b42318", fontSize: "13px", margin: "0 0 14px 0" }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: "100%",
              height: "46px",
              border: "none",
              borderRadius: "8px",
              background: "#e1811f",
              color: "#fff",
              fontWeight: 700,
              letterSpacing: "0.4px",
              cursor: submitting ? "wait" : "pointer",
            }}
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p style={{ margin: "18px 0 0 0", fontSize: "12px" }}>
          <Link to="/" style={{ color: "#777" }}>Back to website</Link>
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
