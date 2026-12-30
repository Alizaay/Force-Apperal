import formalWearBanner from "../assets/images/category/Category Banners/img 7.png";
import sportsWearBanner from "../assets/images/category/Category Banners/img 1.png";
import workWearBanner from "../assets/images/category/Category Banners/img 2.png";
import sportsUniformBanner from "../assets/images/category/Category Banners/img 3.png";
import healthcareBanner from "../assets/images/category/Category Banners/img 4.png";
import hospitalityBanner from "../assets/images/category/Category Banners/img 5.png";
import accessoriesBanner from "../assets/images/category/Category Banners/img 6.png";

import workWearCard from "../assets/images/workwear.jpg";
import formalWearCard from "../assets/images/FormalWear.jpg";
import accessoriesCard from "../assets/images/accessories.jpg";
import healthcareCard from "../assets/images/HealthCare.png";
import productImage from "../assets/images/category/product.png";
import heroImage from "../assets/images/heroImage.png";

import { categoriesData } from "./categoriesData";
import { productsData } from "./productsData";

export const fallbackHeroImage = heroImage;
export const fallbackProductImage = productImage;

export const fallbackHomeSettings = {
  hero_image: heroImage,
  hero_heading: "Performance Meets Style",
  hero_heading_line2: "In Every Stitch",
  hero_subtext:
    "Discover premium-quality sportswear and professional apparel crafted for comfort, durability, and impact. From team kits to workplace uniforms, we deliver solutions that match your standards.",
  hero_cta_text: "Request custom order",
  stat1_value: "18+",
  stat1_label: "Years\nCrafting",
  stat2_value: "156k+",
  stat2_label: "Units\nShipped",
  stat3_value: "100%",
  stat3_label: "Custom Built",
  collections_eyebrow: "Our Categories",
  collections_heading: "Our Diverse Collection",
  solutions_image_1: accessoriesCard,
  solutions_image_2: workWearCard,
  solutions_image_3: heroImage,
  solutions_image_4: formalWearCard,
};

const cardImages = {
  "formal-wear": formalWearCard,
  "sports-wear": sportsWearBanner,
  "work-wear": workWearCard,
  "sports-uniform": sportsUniformBanner,
  "health-care": healthcareCard,
  hospitality: hospitalityBanner,
  accessories: accessoriesCard,
};

const bannerImages = {
  "formal-wear": formalWearBanner,
  "sports-wear": sportsWearBanner,
  "work-wear": workWearBanner,
  "sports-uniform": sportsUniformBanner,
  "health-care": healthcareBanner,
  hospitality: hospitalityBanner,
  accessories: accessoriesBanner,
};

const navDescriptions = {
  "formal-wear": "Blazer, Blouses, shirts....",
  "sports-wear": "Polo Boys & Girls, Shots...",
  "work-wear": "HI VIS, HI VIS Pants...",
  "sports-uniform": "Sports Kits, Fleece, Gym....",
  hospitality: "Aprons, Chef Uniform",
  "health-care": "Scrubs",
  accessories: "Ties, Bags, Duffle Bags",
};

export const fallbackCategories = Object.entries(categoriesData).map(([slug, category], index) => ({
  id: index + 1,
  title: category.title,
  slug,
  subtitle: category.subtitle,
  description: navDescriptions[slug] || category.subtitle,
  card_image: cardImages[slug] || productImage,
  banner_image: bannerImages[slug] || category.banner,
  display_order: index + 1,
  show_on_home: true,
}));

export function fallbackProductsForCategory(slug) {
  const category = categoriesData[slug] || categoriesData["sports-wear"];
  return (category.products || []).map((product) => ({
    id: product.id,
    title: product.title,
    moq: product.moq,
    short_desc: product.desc,
    desc: product.desc,
    description: product.desc,
    image: product.image,
    gallery: [product.image],
    is_featured: product.id <= 4,
    display_order: product.id,
    category_slug: slug,
    created_at: `2024-01-${String(product.id).padStart(2, "0")}T00:00:00`,
  }));
}

export const fallbackFeaturedProducts = fallbackProductsForCategory("formal-wear")
  .slice(0, 4)
  .map((product, index) => ({
    ...product,
    id: index + 1,
    is_featured: true,
  }));

export function fallbackProductDetails(id) {
  return productsData.find((item) => item.id === Number(id)) || productsData[0];
}

export function categoryImage(category, field, fallback) {
  return category?.[field] || fallback || fallbackProductImage;
}
