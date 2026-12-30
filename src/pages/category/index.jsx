import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import CategoryHero from "../../components/category/CategoryHero";
import CategoryFilters from "../../components/category/CategoryFilters";
import ProductGrid from "../../components/category/ProductGrid";
import { useCatalog } from "../../hooks/useCatalog";
import { fetchCategory, fetchProducts, resolveMediaUrl } from "../../services/api";
import { fallbackCategories, fallbackProductImage, fallbackProductsForCategory } from "../../data/fallbackCatalog";

const emptyFilters = {
  type: [],
  size: [],
  gender: [],
  fabric: [],
  color: [],
};

function productHaystack(product) {
  return [
    product.title,
    product.moq,
    product.short_desc,
    product.desc,
    product.description,
    product.specifications,
    product.fabric_details,
    product.customization,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function matchesFilters(product, search, selected) {
  const haystack = productHaystack(product);
  if (search && !haystack.includes(search.toLowerCase())) {
    return false;
  }

  return Object.values(selected).every((options) => {
    if (!options.length) return true;
    return options.some((option) => haystack.includes(option.toLowerCase()));
  });
}

function sortProducts(products, sort) {
  const copy = [...products];
  if (sort === "newest") {
    return copy.sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")) || b.id - a.id);
  }
  if (sort === "popular") {
    return copy.sort((a, b) => (a.display_order || 0) - (b.display_order || 0) || Number(b.is_featured) - Number(a.is_featured));
  }
  return copy.sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || (a.display_order || 0) - (b.display_order || 0));
}

function normalizeProduct(product) {
  return {
    ...product,
    desc: product.short_desc || product.desc || "",
    image: resolveMediaUrl(product.image, fallbackProductImage),
  };
}

const CategoryPage = () => {
  const { slug } = useParams();
  return <CategoryPageInner key={slug} slug={slug} />;
};

const CategoryPageInner = ({ slug }) => {
  const { categories, usingFallback } = useCatalog();
  const initialFallback = fallbackCategories.find((item) => item.slug === slug) || fallbackCategories[1];

  const [category, setCategory] = useState(initialFallback);
  const [products, setProducts] = useState(() => fallbackProductsForCategory(initialFallback.slug));
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(emptyFilters);
  const [sort, setSort] = useState("featured");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      const fallbackCategory = fallbackCategories.find((item) => item.slug === slug) || fallbackCategories[1];
      const localCategory = categories.find((item) => item.slug === slug) || fallbackCategory;

      if (usingFallback) {
        if (!cancelled) {
          setCategory(localCategory);
          setProducts(fallbackProductsForCategory(localCategory.slug).map(normalizeProduct));
          setLoading(false);
        }
        return;
      }

      try {
        const [apiCategory, apiProducts] = await Promise.all([
          fetchCategory(slug),
          fetchProducts({ category_slug: slug, sort }),
        ]);
        if (cancelled) return;
        const merged = {
          ...localCategory,
          ...apiCategory,
          card_image: resolveMediaUrl(apiCategory.card_image, localCategory.card_image),
          banner_image: resolveMediaUrl(apiCategory.banner_image, localCategory.banner_image),
        };
        setCategory(merged);
        setProducts((apiProducts || []).map(normalizeProduct));
      } catch {
        if (cancelled) return;
        setCategory(localCategory);
        setProducts(fallbackProductsForCategory(localCategory.slug).map(normalizeProduct));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [slug, categories, usingFallback, sort]);

  const hasActiveFilters = Boolean(search) || Object.values(selected).some((list) => list.length > 0);

  const visibleProducts = useMemo(() => {
    const filtered = products.filter((product) => matchesFilters(product, search, selected));
    return sortProducts(filtered, sort);
  }, [products, search, selected, sort]);

  const toggleFilter = (group, option) => {
    setSelected((prev) => {
      const current = prev[group] || [];
      const next = current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option];
      return { ...prev, [group]: next };
    });
  };

  return (
    <MainLayout>
      <CategoryHero
        title={category.title}
        subtitle={category.subtitle}
        image={category.banner_image || category.banner}
      />

      <section style={{ backgroundColor: "#fff", width: "100%" }}>
        <div className="category-page-inner" style={{
          maxWidth: "1280px",
          margin: "0 auto",
          padding: "40px 40px 60px",
        }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "220px 1fr",
              gap: "40px",
              alignItems: "start",
            }}
            className="category-layout"
          >
            <CategoryFilters
              search={search}
              onSearchChange={setSearch}
              selected={selected}
              onToggle={toggleFilter}
              onClear={() => {
                setSearch("");
                setSelected(emptyFilters);
              }}
            />
            {loading ? (
              <p style={{ color: "#777", fontSize: "14px" }}>Loading products…</p>
            ) : (
              <ProductGrid products={visibleProducts} sort={sort} onSortChange={setSort} filtered={hasActiveFilters} />
            )}
          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 900px) {
          .category-layout {
            grid-template-columns: 1fr !important;
            gap: 32px !important;
          }
          .category-filters {
            max-width: 100% !important;
          }
        }
        @media (max-width: 640px) {
          .category-page-inner {
            padding: 24px 16px 40px !important;
          }
        }
      `}</style>
    </MainLayout>
  );
};

export default CategoryPage;
