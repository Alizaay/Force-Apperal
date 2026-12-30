import { useEffect, useState } from "react";
import ImageField from "./ImageField";
import {
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminCategories,
  fetchAdminProducts,
  updateAdminProduct,
  uploadAdminImage,
} from "../../services/api";

const emptyForm = {
  category_id: "",
  title: "",
  moq: "",
  short_desc: "",
  description: "",
  specifications: "",
  fabric_details: "",
  customization: "",
  image: "",
  gallery: [],
  is_featured: false,
};

const fieldStyle = {
  width: "100%",
  minHeight: "40px",
  border: "1px solid #d8d2ca",
  borderRadius: "8px",
  padding: "8px 10px",
  boxSizing: "border-box",
};

const ProductsTab = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [filterCategory, setFilterCategory] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async (categoryId = filterCategory) => {
    const [cats, items] = await Promise.all([
      fetchAdminCategories(),
      fetchAdminProducts(categoryId ? { category_id: categoryId } : {}),
    ]);
    setCategories(cats || []);
    setProducts(items || []);
    if (!form.category_id && cats?.[0]) {
      setForm((prev) => ({ ...prev, category_id: String(cats[0].id) }));
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [cats, items] = await Promise.all([fetchAdminCategories(), fetchAdminProducts()]);
        if (cancelled) return;
        setCategories(cats || []);
        setProducts(items || []);
        if (cats?.[0]) {
          setForm((prev) => ({ ...prev, category_id: prev.category_id || String(cats[0].id) }));
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const startEdit = (product) => {
    setEditingId(product.id);
    setForm({
      category_id: String(product.category_id),
      title: product.title || "",
      moq: product.moq || "",
      short_desc: product.short_desc || "",
      description: product.description || "",
      specifications: product.specifications || "",
      fabric_details: product.fabric_details || "",
      customization: product.customization || "",
      image: product.image || "",
      gallery: product.gallery || [],
      is_featured: Boolean(product.is_featured),
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ ...emptyForm, category_id: categories[0] ? String(categories[0].id) : "" });
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    const payload = { ...form, category_id: Number(form.category_id) };
    try {
      if (editingId) {
        await updateAdminProduct({ id: editingId, ...payload });
      } else {
        await createAdminProduct(payload);
      }
      resetForm();
      await load(filterCategory);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleFeatured = async (product) => {
    try {
      await updateAdminProduct({ id: product.id, is_featured: !product.is_featured });
      await load(filterCategory);
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (product) => {
    if (!window.confirm(`Delete ${product.title}?`)) return;
    try {
      await deleteAdminProduct(product.id);
      if (editingId === product.id) resetForm();
      await load(filterCategory);
    } catch (err) {
      setError(err.message);
    }
  };

  const addGalleryImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const result = await uploadAdminImage(file, "products");
      setForm((prev) => ({ ...prev, gallery: [...prev.gallery, result.url] }));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="admin-split" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.1fr) minmax(280px, 0.9fr)", gap: "24px" }}>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "center", marginBottom: "12px" }}>
          <h2 style={{ margin: 0 }}>Products</h2>
          <select
            value={filterCategory}
            onChange={async (event) => {
              const value = event.target.value;
              setFilterCategory(value);
              try {
                await load(value);
              } catch (err) {
                setError(err.message);
              }
            }}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.title}</option>
            ))}
          </select>
        </div>
        {error && <p style={{ color: "#b42318" }}>{error}</p>}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {products.map((product) => (
            <div key={product.id} style={{ background: "#fff", border: "1px solid #ece7df", borderRadius: "12px", padding: "14px", display: "flex", gap: "12px", alignItems: "center" }}>
              <div style={{ width: "64px", height: "64px", borderRadius: "8px", overflow: "hidden", background: "#f4f4f4", flexShrink: 0 }}>
                {product.image ? <img src={product.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
              </div>
              <div style={{ flex: 1 }}>
                <strong>{product.title}</strong>
                <div style={{ fontSize: "12px", color: "#777" }}>{product.category_title} · {product.moq || "No MOQ"}</div>
                <label style={{ fontSize: "12px", display: "inline-flex", gap: "6px", marginTop: "6px" }}>
                  <input type="checkbox" checked={Boolean(product.is_featured)} onChange={() => toggleFeatured(product)} />
                  Featured
                </label>
              </div>
              <button type="button" onClick={() => startEdit(product)}>Edit</button>
              <button type="button" onClick={() => remove(product)}>Delete</button>
            </div>
          ))}
          {products.length === 0 && <p style={{ color: "#777" }}>No products in this view yet.</p>}
        </div>
      </div>

      <form onSubmit={onSubmit} style={{ background: "#fff", border: "1px solid #ece7df", borderRadius: "12px", padding: "18px" }}>
        <h3 style={{ marginTop: 0 }}>{editingId ? "Edit product" : "Add product"}</h3>
        <label style={{ display: "block", marginBottom: "10px" }}>Category
          <select style={fieldStyle} value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} required>
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.title}</option>
            ))}
          </select>
        </label>
        <label style={{ display: "block", marginBottom: "10px" }}>Title
          <input style={fieldStyle} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </label>
        <label style={{ display: "block", marginBottom: "10px" }}>MOQ
          <input style={fieldStyle} value={form.moq} onChange={(e) => setForm({ ...form, moq: e.target.value })} />
        </label>
        <label style={{ display: "block", marginBottom: "10px" }}>Short description
          <input style={fieldStyle} value={form.short_desc} onChange={(e) => setForm({ ...form, short_desc: e.target.value })} />
        </label>
        <label style={{ display: "block", marginBottom: "10px" }}>Description
          <textarea style={{ ...fieldStyle, minHeight: "80px" }} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>
        <label style={{ display: "block", marginBottom: "10px" }}>Specifications
          <textarea style={{ ...fieldStyle, minHeight: "70px" }} value={form.specifications} onChange={(e) => setForm({ ...form, specifications: e.target.value })} />
        </label>
        <label style={{ display: "block", marginBottom: "10px" }}>Fabric details
          <textarea style={{ ...fieldStyle, minHeight: "70px" }} value={form.fabric_details} onChange={(e) => setForm({ ...form, fabric_details: e.target.value })} />
        </label>
        <label style={{ display: "block", marginBottom: "10px" }}>Customization
          <input style={fieldStyle} value={form.customization} onChange={(e) => setForm({ ...form, customization: e.target.value })} placeholder="Embroidery, Screen Print" />
        </label>
        <label style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "12px", fontSize: "13px" }}>
          <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
          Featured
        </label>
        <ImageField label="Main image" value={form.image} folder="products" onChange={(url) => setForm({ ...form, image: url })} />
        <div style={{ marginBottom: "14px" }}>
          <span style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "6px" }}>Gallery images</span>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "8px" }}>
            {form.gallery.map((url) => (
              <button
                key={url}
                type="button"
                onClick={() => setForm({ ...form, gallery: form.gallery.filter((item) => item !== url) })}
                style={{ width: "64px", height: "64px", padding: 0, border: "1px solid #ddd", borderRadius: "8px", overflow: "hidden", cursor: "pointer" }}
                title="Remove"
              >
                <img src={url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </button>
            ))}
          </div>
          <label style={{ display: "inline-flex", alignItems: "center", height: "36px", padding: "0 12px", background: "#111", color: "#fff", borderRadius: "6px", fontSize: "12px", cursor: "pointer" }}>
            Add gallery image
            <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={addGalleryImage} hidden />
          </label>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button type="submit" disabled={saving} style={{ background: "#e1811f", color: "#fff", border: "none", borderRadius: "8px", height: "40px", padding: "0 16px", cursor: "pointer" }}>
            {saving ? "Saving…" : editingId ? "Save changes" : "Add product"}
          </button>
          {editingId && <button type="button" onClick={resetForm}>Cancel</button>}
        </div>
      </form>
    </div>
  );
};

export default ProductsTab;
