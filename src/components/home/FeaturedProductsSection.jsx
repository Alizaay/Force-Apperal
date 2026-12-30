import ProductCard from "../category/ProductCard";

const FeaturedProductsSection = ({ products }) => {
  return (
    <section className="featured-products-section" style={{ backgroundColor: "#f7f4ef", width: "100%", padding: "70px 0" }}>
      <div className="featured-products-container" style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 40px" }}>
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <p style={{ color: "#e1811f", fontSize: "10px", textTransform: "uppercase", letterSpacing: "2.5px", fontWeight: 500, marginBottom: "10px" }}>
            Featured
          </p>
          <h2 className="featured-products-heading" style={{ fontSize: "40px", fontWeight: 900, textTransform: "uppercase", letterSpacing: "-1px", color: "#111", lineHeight: 1, margin: 0 }}>
            Featured Products
          </h2>
        </div>

        <div
          className="featured-products-grid"
          style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "20px" }}
        >
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

      <style>{`
        .featured-products-section .product-card {
          background-color: #fff;
          border-radius: 8px;
          padding: 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          min-height: 130px;
          border: 1px solid #efe7dd;
        }
        .featured-products-section .product-card-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background-color: #e1811f;
          border-radius: 4px;
          padding: 8px 18px;
          font-size: 13px;
          color: #fff;
          text-decoration: none;
          font-weight: 500;
        }
        @media (max-width: 768px) {
          .featured-products-container {
            padding-left: 20px !important;
            padding-right: 20px !important;
          }
          .featured-products-heading {
            font-size: 28px !important;
          }
          .featured-products-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
};

export default FeaturedProductsSection;
