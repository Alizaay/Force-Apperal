import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import ProductGallery from "../../components/product/ProductGallery";
import ProductInfo from "../../components/product/ProductInfo";
import ProductTabs from "../../components/product/ProductTabs";
import RelatedProducts from "../../components/product/RelatedProducts";

import { productsData } from "../../data/productsData";
import { fetchProduct, fetchProducts, resolveMediaUrl } from "../../services/api";
import { fallbackProductImage } from "../../data/fallbackCatalog";

function splitList(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (!value) return [];
  return String(value)
    .split(/[,|\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function mapApiProduct(product) {
  const image = resolveMediaUrl(product.image, fallbackProductImage);
  const gallery = (product.gallery?.length ? product.gallery : [product.image])
    .filter(Boolean)
    .map((item) => resolveMediaUrl(item, image));

  return {
    ...product,
    image,
    gallery: gallery.length ? gallery : [image],
    shortDescription: product.short_desc || product.shortDescription || "",
    info: [
      { label: "MOQ", value: product.moq || "—" },
      { label: "Category", value: product.category_title || "—" },
    ],
    colors: product.colors || ["#111111", "#ffffff", "#e1811f"],
    customization: splitList(product.customization).length ? splitList(product.customization) : ["Custom branding"],
    tabs: {
      Description: product.description || product.short_desc || "",
      Specifications: product.specifications || "",
      "Fabric Details": product.fabric_details || "",
      Customization: Array.isArray(product.customization)
        ? product.customization.join(", ")
        : String(product.customization || ""),
    },
  };
}

const ProductDetails = () => {
  const { id } = useParams();
  const fallback = productsData.find((item) => item.id === Number(id)) || productsData[0];
  const [product, setProduct] = useState(fallback);
  const [relatedProducts, setRelatedProducts] = useState(
    productsData.filter((item) => item.id !== fallback.id).slice(0, 4)
  );

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const apiProduct = await fetchProduct(id);
        if (cancelled) return;
        const mapped = mapApiProduct(apiProduct);
        setProduct(mapped);

        const related = await fetchProducts({
          category_slug: apiProduct.category_slug,
        });
        if (cancelled) return;
        setRelatedProducts(
          (related || [])
            .filter((item) => item.id !== mapped.id)
            .slice(0, 4)
            .map((item) => ({
              id: item.id,
              title: item.title,
              image: resolveMediaUrl(item.image, fallbackProductImage),
            }))
        );
      } catch {
        if (cancelled) return;
        const local = productsData.find((item) => item.id === Number(id)) || productsData[0];
        setProduct(local);
        setRelatedProducts(productsData.filter((item) => item.id !== local.id).slice(0, 4));
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <MainLayout>
      <section className="product-page-section" style={{ backgroundColor: "#fbf8f6", width: "100%", padding: "40px 0 80px" }}>
        <div className="product-page-outer" style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 40px" }}>
          <div style={{
            width: "100%",
            maxWidth: "1050px",
            margin: "0 auto",
            backgroundColor: "#fff",
            borderRadius: "16px",
            padding: "40px 48px 48px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
            border: "1px solid #f0eae2",
            background: "radial-gradient(circle at 10% 20%, rgba(225,129,31,0.06), transparent 25%), radial-gradient(circle at 90% 80%, rgba(225,129,31,0.04), transparent 20%), #fff",
          }} className="product-card-wrap">

            {/* Gallery + Info */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "420px 1fr",
                gap: "60px",
                alignItems: "start",
              }}
              className="product-top-grid"
            >
              <ProductGallery product={product} />
              <ProductInfo product={product} />
            </div>

            <ProductTabs product={product} />
            <RelatedProducts products={relatedProducts.length ? relatedProducts.slice(0, 4) : productsData.slice(0, 4)} />
          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 1024px) {
          .product-top-grid {
            grid-template-columns: 1fr !important;
            gap: 40px !important;
          }
          .product-card-wrap {
            padding: 28px 24px 36px !important;
          }
        }
        @media (max-width: 640px) {
          .product-page-outer {
            padding-left: 16px !important;
            padding-right: 16px !important;
          }
          .product-page-section {
            padding-top: 24px !important;
            padding-bottom: 48px !important;
          }
          .product-card-wrap {
            padding: 20px 16px 28px !important;
            border-radius: 12px !important;
          }
        }
      `}</style>
    </MainLayout>
  );
};

export default ProductDetails;
