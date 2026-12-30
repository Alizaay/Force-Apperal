import { useEffect, useState } from "react";
import ImageField from "./ImageField";
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  reorderAdminCategories,
  updateAdminCategory,
} from "../../services/api";

const emptyForm = {
  title: "",
  slug: "",
  subtitle: "",
  card_image: "",
  banner_image: "",
  show_on_home: true,
};

const fieldStyle = {
  width: "100%",
  height: "40px",
  border: "1px solid #d8d2ca",
  borderRadius: "8px",
  padding: "0 10px",
  boxSizing: "border-box",
};

const CategoriesTab = () => {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const data = await fetchAdminCategories();
    setCategories(data || []);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchAdminCategories();
        if (!cancelled) setCategories(data || []);
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const startEdit = (category) => {
    setEditingId(category.id);
    setForm({
      title: category.title || "",
      slug: category.slug || "",
      subtitle: category.subtitle || "",
      card_image: category.card_image || "",
      banner_image: category.banner_image || "",
      show_on_home: Boolean(category.show_on_home),
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editingId) {
        await updateAdminCategory({ id: editingId, ...form });
      } else {
        await createAdminCategory(form);
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const move = async (index, direction) => {
    const next = [...categories];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setCategories(next);
    try {
      const saved = await reorderAdminCategories(next.map((item) => item.id));
      setCategories(saved || next);
    } catch (err) {
      setError(err.message);
      await load();
    }
  };

  const toggleHome = async (category) => {
    try {
      await updateAdminCategory({ id: category.id, show_on_home: !category.show_on_home });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (category) => {
    if (!window.confirm(`Delete ${category.title}? Products in this category will also be deleted.`)) return;
    try {
      await deleteAdminCategory(category.id);
      if (editingId === category.id) resetForm();
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="admin-split" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.1fr) minmax(280px, 0.9fr)", gap: "24px" }}>
      <div>
        <h2 style={{ marginTop: 0 }}>Categories</h2>
        {error && <p style={{ color: "#b42318" }}>{error}</p>}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {categories.map((category, index) => (
            <div key={category.id} style={{ background: "#fff", border: "1px solid #ece7df", borderRadius: "12px", padding: "14px", display: "flex", gap: "12px", alignItems: "center" }}>
              <div style={{ width: "64px", height: "64px", borderRadius: "8px", overflow: "hidden", background: "#f4f4f4", flexShrink: 0 }}>
                {category.card_image ? <img src={category.card_image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong>{category.title}</strong>
                <div style={{ fontSize: "12px", color: "#777" }}>/{category.slug}</div>
                <label style={{ fontSize: "12px", display: "inline-flex", gap: "6px", marginTop: "6px" }}>
                  <input type="checkbox" checked={Boolean(category.show_on_home)} onChange={() => toggleHome(category)} />
                  Show on Home
                </label>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <button type="button" onClick={() => move(index, -1)}>Up</button>
                <button type="button" onClick={() => move(index, 1)}>Down</button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <button type="button" onClick={() => startEdit(category)}>Edit</button>
                <button type="button" onClick={() => remove(category)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={onSubmit} style={{ background: "#fff", border: "1px solid #ece7df", borderRadius: "12px", padding: "18px" }}>
        <h3 style={{ marginTop: 0 }}>{editingId ? "Edit category" : "Add category"}</h3>
        <label style={{ display: "block", marginBottom: "10px" }}>Title
          <input style={fieldStyle} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </label>
        <label style={{ display: "block", marginBottom: "10px" }}>Slug
          <input style={fieldStyle} value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto from title if empty" />
        </label>
        <label style={{ display: "block", marginBottom: "10px" }}>Subtitle
          <input style={fieldStyle} value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
        </label>
        <label style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "12px", fontSize: "13px" }}>
          <input type="checkbox" checked={form.show_on_home} onChange={(e) => setForm({ ...form, show_on_home: e.target.checked })} />
          Show on Home
        </label>
        <ImageField label="Card image" value={form.card_image} folder="categories" onChange={(url) => setForm({ ...form, card_image: url })} />
        <ImageField label="Banner image" value={form.banner_image} folder="categories" onChange={(url) => setForm({ ...form, banner_image: url })} />
        <div style={{ display: "flex", gap: "8px" }}>
          <button type="submit" disabled={saving} style={{ background: "#e1811f", color: "#fff", border: "none", borderRadius: "8px", height: "40px", padding: "0 16px", cursor: "pointer" }}>
            {saving ? "Saving…" : editingId ? "Save changes" : "Add category"}
          </button>
          {editingId && <button type="button" onClick={resetForm}>Cancel</button>}
        </div>
      </form>
    </div>
  );
};

export default CategoriesTab;
