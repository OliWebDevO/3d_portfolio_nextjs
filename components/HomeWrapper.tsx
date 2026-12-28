'use client';
import dynamic from "next/dynamic";
import NavBar from "@/components/NavBar";
import Hero from "@/sections/Hero";
import ImageRect from "@/components/ImageRect";

const Slider = dynamic(() => import("@/components/models/MaterialUiSlider/Slider"), {
  ssr: false,
  // Same id as the real section, so the "Projets" link works before the slider is loaded
  loading: () => <section id="work" style={{ minHeight: "80svh" }} />,
});
const ShowcaseSection = dynamic(() => import("@/sections/ShowcaseSection"), {
  loading: () => <div style={{ minHeight: "100svh" }} />,
});
const LogoSection = dynamic(() => import("@/sections/LogoSection"), {
  loading: () => <div style={{ minHeight: "20svh" }} />,
});
const FeatureCards = dynamic(() => import("@/sections/FeatureCards"), {
  loading: () => <div style={{ minHeight: "40svh" }} />,
});
const StepsSection = dynamic(() => import("@/sections/StepsSection"), {
  loading: () => <div style={{ minHeight: "100svh" }} />,
});
const ProductsSection = dynamic(() => import("@/sections/ProductsSection"), {
  loading: () => <div style={{ minHeight: "60svh" }} />,
});
const FAQSection = dynamic(() => import("@/sections/FAQSection"), {
  loading: () => <div style={{ minHeight: "60svh" }} />,
});
const Footer = dynamic(() => import("@/sections/Footer"), {
  loading: () => <div style={{ minHeight: "10svh" }} />,
});

export default function HomeWrapper() {
  return (
    <>
      <main>
        <NavBar />
        <Hero />
        <Slider />
        <ShowcaseSection />
        <LogoSection mode="text" />
        <ProductsSection />
        <FeatureCards variant="home" />
        <StepsSection />
        <ImageRect />
        <FAQSection />
        {/* Spacer to give last-section animations enough scroll room */}
        <div className="h-[15svh] md:h-[20svh]" aria-hidden="true" />
        <Footer />
      </main>
    </>
  );
}
