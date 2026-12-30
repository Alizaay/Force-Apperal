import MainLayout from "../../layouts/MainLayout";

import HeroSection from "../../components/home/HeroSection";
import CollectionSection from "../../components/home/CollectionsSection";
import FeaturedProductsSection from "../../components/home/FeaturedProductsSection";
import SolutionsSection from "../../components/home/SolutionsSection";
import WhyChooseUs from "../../components/home/WhyChooseUs";
import CTASection from "../../components/home/CTASection";
import { useCatalog } from "../../hooks/useCatalog";

const Home = () => {
  const { homeSettings, featuredProducts } = useCatalog();

  return (
    <MainLayout>

      <HeroSection heroImage={homeSettings.hero_image} settings={homeSettings} />

      <CollectionSection />

      {featuredProducts.length > 0 && (
        <FeaturedProductsSection products={featuredProducts} />
      )}

      <SolutionsSection settings={homeSettings} />

      <WhyChooseUs />

      <CTASection />

    </MainLayout>
  );
};

export default Home;
