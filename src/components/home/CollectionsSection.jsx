import { Link } from "react-router-dom";
import workWearIcon from "../../assets/icons/clothicon.svg";
import healthcareIcon from "../../assets/icons/healthicon.svg";
import { useCatalog } from "../../hooks/useCatalog";

const CollectionSection = () => {
  const { homeCategories, homeSettings } = useCatalog();
  const eyebrow = homeSettings.collections_eyebrow || "Our Categories";
  const heading = homeSettings.collections_heading || "Our Diverse Collection";

  return (
    <section className="collections-section" style={{ backgroundColor: "#fff", width: "100%", padding: "70px 0" }}>
      <div className="collections-container" style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 40px" }}>
        <div style={{ textAlign: "center", marginBottom: "48px" }}>
          <p style={{ color: "#e1811f", fontSize: "10px", textTransform: "uppercase", letterSpacing: "2.5px", fontWeight: 500, marginBottom: "10px" }}>
            {eyebrow}
          </p>
          <h2 className="collections-heading" style={{ fontSize: "40px", fontWeight: 900, textTransform: "uppercase", letterSpacing: "-1px", color: "#111", lineHeight: 1 }}>
            {heading}
          </h2>
        </div>

        <div className="collections-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "28px", maxWidth: "980px", margin: "0 auto" }}>
          {homeCategories.map((item) => {
            const icon = item.slug === "health-care" ? healthcareIcon : workWearIcon;
            return (
              <Link
                key={item.slug}
                to={`/category/${item.slug}`}
                className="collection-card"
                style={{
                  backgroundColor: "#f4f4f4",
                  borderRadius: "8px",
                  padding: "28px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "20px",
                  minHeight: "200px",
                  textDecoration: "none",
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    width: "36px", height: "36px", backgroundColor: "#faead9",
                    borderRadius: "6px", display: "flex", alignItems: "center",
                    justifyContent: "center", marginBottom: "14px",
                  }}>
                    <img src={icon} alt="" style={{ width: "18px", height: "18px" }} />
                  </div>
                  <h3 style={{ fontSize: "20px", fontWeight: 900, textTransform: "uppercase", color: "#111", marginBottom: "10px", lineHeight: 1.2 }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: "13px", lineHeight: 1.65, color: "#8c8c8c" }}>
                    {item.subtitle}
                  </p>
                </div>

                <div className="collection-card-image" style={{
                  width: "130px", height: "130px", flexShrink: 0,
                  backgroundColor: "#fff", borderRadius: "8px",
                  overflow: "hidden",
                }}>
                  <img src={item.card_image} alt={item.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <style>{`
        .collection-card:hover {
          box-shadow: 0 10px 24px rgba(0,0,0,0.08);
        }
        @media (max-width: 768px) {
          .collections-container {
            padding-left: 20px !important;
            padding-right: 20px !important;
          }
          .collections-section {
            padding-top: 48px !important;
            padding-bottom: 48px !important;
          }
          .collections-heading {
            font-size: 28px !important;
          }
          .collections-grid {
            grid-template-columns: 1fr !important;
            gap: 16px !important;
          }
        }
        @media (max-width: 480px) {
          .collections-container {
            padding-left: 16px !important;
            padding-right: 16px !important;
          }
          .collection-card {
            flex-direction: column !important;
            align-items: flex-start !important;
            padding: 20px !important;
            min-height: auto !important;
          }
          .collection-card-image {
            width: 100% !important;
            height: 180px !important;
          }
        }
      `}</style>
    </section>
  );
};

export default CollectionSection;
