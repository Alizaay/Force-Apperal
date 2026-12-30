import { useEffect, useMemo, useState } from "react";
import { CatalogContext } from "./catalogContext";
import { fetchCategories, fetchHome, resolveMediaUrl } from "../services/api";
import {
  fallbackCategories,
  fallbackFeaturedProducts,
  fallbackHomeSettings,
} from "../data/fallbackCatalog";

function mergeCategory(category) {
  const fallback = fallbackCategories.find((item) => item.slug === category.slug);
  return {
    ...fallback,
    ...category,
    description: category.subtitle || fallback?.description || "",
    card_image: resolveMediaUrl(category.card_image, fallback?.card_image),
    banner_image: resolveMediaUrl(category.banner_image, fallback?.banner_image),
    show_on_home: category.show_on_home !== false,
  };
}

function mergeHomeSettings(settings) {
  if (!settings) return fallbackHomeSettings;
  return {
    ...fallbackHomeSettings,
    ...settings,
    hero_image: resolveMediaUrl(settings.hero_image, fallbackHomeSettings.hero_image),
    solutions_image_1: resolveMediaUrl(settings.solutions_image_1, fallbackHomeSettings.solutions_image_1),
    solutions_image_2: resolveMediaUrl(settings.solutions_image_2, fallbackHomeSettings.solutions_image_2),
    solutions_image_3: resolveMediaUrl(settings.solutions_image_3, fallbackHomeSettings.solutions_image_3),
    solutions_image_4: resolveMediaUrl(settings.solutions_image_4, fallbackHomeSettings.solutions_image_4),
  };
}

export function CatalogProvider({ children }) {
  const [categories, setCategories] = useState(fallbackCategories);
  const [homeSettings, setHomeSettings] = useState(fallbackHomeSettings);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [usingFallback, setUsingFallback] = useState(true);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [home, allCategories] = await Promise.all([fetchHome(), fetchCategories()]);
        if (cancelled) return;

        const mergedCategories = (allCategories || []).map(mergeCategory);
        setCategories(mergedCategories.length ? mergedCategories : fallbackCategories);
        setHomeSettings(mergeHomeSettings(home?.settings));
        setFeaturedProducts(
          (home?.featured_products || []).map((product) => ({
            ...product,
            image: resolveMediaUrl(product.image, fallbackFeaturedProducts[0]?.image),
            desc: product.short_desc || product.desc || "",
          }))
        );
        setUsingFallback(false);
      } catch {
        if (cancelled) return;
        setCategories(fallbackCategories);
        setHomeSettings(fallbackHomeSettings);
        setFeaturedProducts([]);
        setUsingFallback(true);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const homeCategories = useMemo(
    () => categories.filter((category) => category.show_on_home),
    [categories]
  );

  const value = useMemo(
    () => ({
      categories,
      homeCategories,
      homeSettings,
      featuredProducts,
      usingFallback,
      loaded,
    }),
    [categories, homeCategories, homeSettings, featuredProducts, usingFallback, loaded]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}
