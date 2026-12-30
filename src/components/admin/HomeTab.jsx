import { useEffect, useState } from "react";
import ImageField from "./ImageField";
import { fetchAdminHome, updateAdminHome } from "../../services/api";

const fieldStyle = {
  width: "100%",
  minHeight: "40px",
  border: "1px solid #d8d2ca",
  borderRadius: "8px",
  padding: "8px 10px",
  boxSizing: "border-box",
};

const HomeTab = () => {
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchAdminHome()
      .then(setForm)
      .catch((err) => setError(err.message));
  }, []);

  if (!form) {
    return <p>{error || "Loading home settings…"}</p>;
  }

  const setField = (key, value) => {
    setSaved(false);
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const updated = await updateAdminHome(form);
      setForm(updated);
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="admin-split" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(280px, 0.9fr)", gap: "24px" }}>
      <div style={{ background: "#fff", border: "1px solid #ece7df", borderRadius: "12px", padding: "18px" }}>
        <h2 style={{ marginTop: 0 }}>Home Page</h2>
        {error && <p style={{ color: "#b42318" }}>{error}</p>}
        {saved && <p style={{ color: "#067647" }}>Home page saved.</p>}

        <ImageField label="Hero image" value={form.hero_image || ""} folder="home" onChange={(url) => setField("hero_image", url)} />

        <label style={{ display: "block", marginBottom: "10px" }}>Hero heading
          <input style={fieldStyle} value={form.hero_heading || ""} onChange={(e) => setField("hero_heading", e.target.value)} />
        </label>
        <label style={{ display: "block", marginBottom: "10px" }}>Hero heading line 2
          <input style={fieldStyle} value={form.hero_heading_line2 || ""} onChange={(e) => setField("hero_heading_line2", e.target.value)} />
        </label>
        <label style={{ display: "block", marginBottom: "10px" }}>Hero subtext
          <textarea style={{ ...fieldStyle, minHeight: "90px" }} value={form.hero_subtext || ""} onChange={(e) => setField("hero_subtext", e.target.value)} />
        </label>
        <label style={{ display: "block", marginBottom: "10px" }}>CTA text
          <input style={fieldStyle} value={form.hero_cta_text || ""} onChange={(e) => setField("hero_cta_text", e.target.value)} />
        </label>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          {["stat1", "stat2", "stat3"].map((stat) => (
            <div key={stat} style={{ gridColumn: "1 / -1", display: "grid", gridTemplateColumns: "120px 1fr", gap: "10px" }}>
              <input style={fieldStyle} value={form[`${stat}_value`] || ""} onChange={(e) => setField(`${stat}_value`, e.target.value)} placeholder="Value" />
              <input style={fieldStyle} value={form[`${stat}_label`] || ""} onChange={(e) => setField(`${stat}_label`, e.target.value)} placeholder="Label" />
            </div>
          ))}
        </div>

        <label style={{ display: "block", margin: "12px 0 10px" }}>Collections eyebrow
          <input style={fieldStyle} value={form.collections_eyebrow || ""} onChange={(e) => setField("collections_eyebrow", e.target.value)} />
        </label>
        <label style={{ display: "block", marginBottom: "10px" }}>Collections heading
          <input style={fieldStyle} value={form.collections_heading || ""} onChange={(e) => setField("collections_heading", e.target.value)} />
        </label>

        <ImageField label="Solutions image 1" value={form.solutions_image_1 || ""} folder="home" onChange={(url) => setField("solutions_image_1", url)} />
        <ImageField label="Solutions image 2" value={form.solutions_image_2 || ""} folder="home" onChange={(url) => setField("solutions_image_2", url)} />
        <ImageField label="Solutions image 3" value={form.solutions_image_3 || ""} folder="home" onChange={(url) => setField("solutions_image_3", url)} />
        <ImageField label="Solutions image 4" value={form.solutions_image_4 || ""} folder="home" onChange={(url) => setField("solutions_image_4", url)} />

        <button type="submit" disabled={saving} style={{ background: "#e1811f", color: "#fff", border: "none", borderRadius: "8px", height: "42px", padding: "0 18px", cursor: "pointer" }}>
          {saving ? "Saving…" : "Save home page"}
        </button>
      </div>

      <div style={{ background: "#fff", border: "1px solid #ece7df", borderRadius: "12px", padding: "18px" }}>
        <h3 style={{ marginTop: 0 }}>Live preview</h3>
        <div style={{ background: "#f4f4f4", borderRadius: "12px", padding: "18px" }}>
          <p style={{ color: "#e1811f", fontSize: "10px", letterSpacing: "2px", textTransform: "uppercase" }}>Hero</p>
          <h2 style={{ margin: "0 0 8px 0", fontSize: "24px" }}>{form.hero_heading}</h2>
          <h3 style={{ margin: "0 0 12px 0", fontSize: "20px" }}>{form.hero_heading_line2}</h3>
          <p style={{ fontSize: "13px", color: "#555", lineHeight: 1.6 }}>{form.hero_subtext}</p>
          {form.hero_image && (
            <img src={form.hero_image} alt="Hero preview" style={{ width: "100%", maxHeight: "220px", objectFit: "contain", background: "#fff", borderRadius: "8px" }} />
          )}
          <div style={{ display: "flex", gap: "16px", marginTop: "16px" }}>
            {["stat1", "stat2", "stat3"].map((stat) => (
              <div key={stat}>
                <strong>{form[`${stat}_value`]}</strong>
                <div style={{ fontSize: "11px", whiteSpace: "pre-line" }}>{form[`${stat}_label`]}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
};

export default HomeTab;
