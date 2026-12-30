import { useState } from "react";
import { uploadAdminImage } from "../../services/api";

const ImageField = ({ label, value, folder, onChange }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const onFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const result = await uploadAdminImage(file, folder);
      onChange(result.url);
    } catch (err) {
      setError(err.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ marginBottom: "14px" }}>
      <span style={{ display: "block", fontSize: "12px", fontWeight: 700, marginBottom: "6px", color: "#333" }}>{label}</span>
      <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ width: "88px", height: "88px", borderRadius: "8px", overflow: "hidden", background: "#f4f4f4", border: "1px solid #e6e0d8" }}>
          {value ? (
            <img src={value} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#aaa", fontSize: "11px" }}>
              No image
            </div>
          )}
        </div>
        <div>
          <label style={{ display: "inline-flex", alignItems: "center", height: "36px", padding: "0 12px", background: "#111", color: "#fff", borderRadius: "6px", fontSize: "12px", cursor: "pointer" }}>
            {uploading ? "Uploading…" : "Upload image"}
            <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={onFile} hidden disabled={uploading} />
          </label>
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              style={{ marginLeft: "8px", background: "none", border: "none", color: "#b42318", cursor: "pointer", fontSize: "12px" }}
            >
              Remove
            </button>
          )}
          {error && <p style={{ color: "#b42318", fontSize: "12px", margin: "8px 0 0 0" }}>{error}</p>}
        </div>
      </div>
    </div>
  );
};

export default ImageField;
