import { useState } from "react";
import { FiChevronDown } from "react-icons/fi";

const filterGroups = [
  {
    title: "Product Type",
    key: "type",
    options: ["Polo Boys & Girls", "Sports Shoes", "Sports Pants", "Fleece", "Rugby", "Jackets", "Blazer", "Scrubs"],
  },
  {
    title: "Size",
    key: "size",
    options: ["XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL"],
  },
  {
    title: "Gender",
    key: "gender",
    options: ["Male", "Female", "Unisex", "Kids"],
  },
  {
    title: "Fabric",
    key: "fabric",
    options: ["Cotton", "Polyester", "Nylon", "Spandex"],
  },
  {
    title: "Color",
    key: "color",
    options: ["Black", "White", "Blue", "Red", "Green"],
  },
];

const CategoryFilters = ({ search, onSearchChange, selected, onToggle, onClear }) => {
  const [openGroups, setOpenGroups] = useState({
    "Product Type": true,
    Size: true,
    Gender: false,
    Fabric: false,
    Color: false,
  });

  const toggleGroup = (title) => {
    setOpenGroups((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const activeCount = Object.values(selected || {}).reduce((sum, list) => sum + (list?.length || 0), 0);

  return (
    <aside style={{ width: "100%", maxWidth: "220px", flexShrink: 0 }} className="category-filters">
      <h3 style={{
        fontSize: "13px",
        textTransform: "uppercase",
        letterSpacing: "2.5px",
        fontWeight: 600,
        color: "#444",
        marginBottom: "16px",
        marginTop: 0,
      }}>
        Filters
      </h3>

      <label style={{ display: "block", marginBottom: "20px" }}>
        <span style={{ display: "block", fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: "#777", marginBottom: "8px" }}>
          Search
        </span>
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search products"
          style={{
            width: "100%",
            height: "36px",
            border: "1px solid #d8d2ca",
            borderRadius: "4px",
            padding: "0 10px",
            fontSize: "13px",
            outline: "none",
            boxSizing: "border-box",
          }}
        />
      </label>

      {filterGroups.map((group) => (
        <div
          key={group.title}
          style={{
            borderBottom: "1px solid #e0dbd4",
            paddingBottom: "16px",
            marginBottom: "16px",
          }}
        >
          <button
            type="button"
            onClick={() => toggleGroup(group.title)}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "0 0 12px 0",
            }}
          >
            <span style={{
              fontSize: "12px",
              textTransform: "uppercase",
              fontWeight: 900,
              letterSpacing: "0.5px",
              color: "#111",
            }}>
              {group.title}
            </span>
            <FiChevronDown
              style={{
                fontSize: "14px",
                transition: "transform 0.3s",
                transform: openGroups[group.title] ? "rotate(180deg)" : "rotate(0deg)",
              }}
            />
          </button>

          {openGroups[group.title] && (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {group.options.map((option) => {
                const checked = (selected[group.key] || []).includes(option);
                return (
                  <label
                    key={option}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      fontSize: "13px",
                      color: "#555",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggle(group.key, option)}
                      style={{ width: "15px", height: "15px", accentColor: "#e1811f", cursor: "pointer" }}
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      ))}

      {(activeCount > 0 || search) && (
        <button
          type="button"
          onClick={onClear}
          style={{
            background: "none",
            border: "none",
            color: "#e1811f",
            fontSize: "12px",
            fontWeight: 700,
            cursor: "pointer",
            padding: 0,
          }}
        >
          Clear filters
        </button>
      )}
    </aside>
  );
};

export default CategoryFilters;
