import { Suspense, lazy, useState, useEffect, useRef, useCallback } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, ChevronRight, Sparkles, Eye, Home, Smartphone, Star } from "lucide-react";
import { Link } from "react-router-dom";
import heroSlide1 from "@/assets/hero-slide-1.jpg";
import heroSlide2 from "@/assets/hero-slide-2.jpg";
import heroSlide3 from "@/assets/hero-slide-3.jpg";
import eyeCheckup from "@/assets/eye-checkup.jpg";
// Collection images
import collBestsellers from "@/assets/collection-bestsellers.jpg";
import collPremium from "@/assets/collection-premium.jpg";
import collCrystal from "@/assets/collection-crystal.jpg";
import collTransition from "@/assets/collection-transition.jpg";
import collLightweight from "@/assets/collection-lightweight.jpg";
import collBold from "@/assets/collection-bold.jpg";
// Shape images
import shapeRectangle from "@/assets/shape-rectangle.jpg";
import shapeRound from "@/assets/shape-round.jpg";
import shapeCateye from "@/assets/shape-cateye.jpg";
import shapeAviator from "@/assets/shape-aviator.jpg";
import shapeWayfarer from "@/assets/shape-wayfarer.jpg";
import shapeOval from "@/assets/shape-oval.jpg";
// Brand images
import brandVisionx from "@/assets/brand-visionx.jpg";
import brandOpticraft from "@/assets/brand-opticraft.jpg";
import brandClassicvue from "@/assets/brand-classicvue.jpg";
import brandLuxframe from "@/assets/brand-luxframe.jpg";
import brandActivevision from "@/assets/brand-activevision.jpg";
import brandPureoptic from "@/assets/brand-pureoptic.jpg";

import { useProducts } from "@/hooks/useProducts";
import ProductCard from "@/components/ProductCard";
import { ProductGridSkeleton, CollectionGridSkeleton, BrandGridSkeleton, ShapeSkeleton } from "@/components/ProductCardSkeleton";
import OptimizedImage from "@/components/OptimizedImage";
import { ScrollReveal, StaggerContainer, StaggerItem, PageTransition } from "@/components/ScrollAnimations";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";



/* ─── Hero Slides ─── */
const heroSlides = [
  { image: heroSlide1, title: "Premium Sunglasses", subtitle: "FOR THE BOLD", cta: "Explore Collection", link: "/products?category=sunglasses" },
  { image: heroSlide2, title: "Trendy Eyeglasses", subtitle: "STYLE MEETS COMFORT", cta: "Shop Now", link: "/products" },
  { image: heroSlide3, title: "Luxury Frames", subtitle: "CRAFTED TO PERFECTION", cta: "View Premium", link: "/products" },
];

/* ─── Top Categories ─── */
const topCategories = [
  { id: "computer", name: "Eyeglasses", icon: "👓", link: "/products?category=computer" },
  { id: "sunglasses", name: "Sunglasses", icon: "🕶️", link: "/products?category=sunglasses" },
  { id: "reading", name: "Reading", icon: "📖", link: "/products?category=reading" },
  { id: "kids", name: "Kids Glasses", icon: "🧒", link: "/products?category=kids" },
  { id: "sale", name: "Sale", icon: "🏷️", link: "/products" },
];

/* ─── Frame Shapes with images ─── */
const frameShapes = [
  { name: "Rectangle", shape: "rectangular", image: shapeRectangle },
  { name: "Round", shape: "round", image: shapeRound },
  { name: "Cat Eye", shape: "cat-eye", image: shapeCateye },
  { name: "Aviator", shape: "aviator", image: shapeAviator },
  { name: "Wayfarer", shape: "wayfarer", image: shapeWayfarer },
  { name: "Oval", shape: "oval", image: shapeOval },
];

/* ─── Brands with images ─── */
const brands = [
  { name: "VisionX", tagline: "Starts at ₹750", image: brandVisionx },
  { name: "OptiCraft", tagline: "Starts at ₹500", image: brandOpticraft },
  { name: "ClassicVue", tagline: "Starts at ₹1999", image: brandClassicvue },
  { name: "LuxFrame", tagline: "Starts at ₹1500", image: brandLuxframe },
  { name: "ActiveVision", tagline: "Starts at ₹999", image: brandActivevision },
  { name: "PureOptic", tagline: "Starts at ₹450", image: brandPureoptic },
];

/* ─── Collections with images ─── */
const collections = [
  { title: "Bestsellers", subtitle: "Top Picks", image: collBestsellers },
  { title: "Premium Eyewear", subtitle: "Luxury Collection", image: collPremium },
  { title: "Crystal Clear", subtitle: "Transparent Frames", image: collCrystal },
  { title: "2 in 1: Eye + Sun", subtitle: "Transition Lenses", image: collTransition },
  { title: "Feather-light", subtitle: "Ultra Light Frames", image: collLightweight },
  { title: "Bold & Edgy", subtitle: "Statement Pieces", image: collBold },
];

/* ─── Hero Carousel with preloading ─── */
const HeroCarousel = () => {
  const [current, setCurrent] = useState(0);
  const [imagesPreloaded, setImagesPreloaded] = useState(false);

  // Preload all hero images eagerly
  useEffect(() => {
    let loaded = 0;
    heroSlides.forEach((slide) => {
      const img = new Image();
      img.src = slide.image;
      img.onload = () => {
        loaded++;
        if (loaded === heroSlides.length) setImagesPreloaded(true);
      };
    });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrent((p) => (p + 1) % heroSlides.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const slide = heroSlides[current];

  return (
    <section className="relative h-[60vh] md:h-[80vh] overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0"
        >
          <OptimizedImage
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-cover"
            wrapperClassName="w-full h-full"
            priority={true}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/70 via-foreground/30 to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 flex items-center z-10">
        <div className="container mx-auto px-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6 }}
              className="max-w-xl"
            >
              <p className="text-primary-foreground/60 text-sm md:text-base font-medium tracking-[0.3em] uppercase mb-3">
                {slide.subtitle}
              </p>
              <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-primary-foreground leading-tight mb-6">
                {slide.title}
              </h1>
              <Link to={slide.link}>
                <Button size="lg" className="rounded-xl gradient-bg text-primary-foreground border-0 font-display font-semibold glow px-8 h-12">
                  {slide.cta} <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <button
        onClick={() => setCurrent((p) => (p - 1 + heroSlides.length) % heroSlides.length)}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-background/20 backdrop-blur-sm flex items-center justify-center text-primary-foreground hover:bg-background/40 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>
      <button
        onClick={() => setCurrent((p) => (p + 1) % heroSlides.length)}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-background/20 backdrop-blur-sm flex items-center justify-center text-primary-foreground hover:bg-background/40 transition-colors"
      >
        <ArrowRight className="w-5 h-5" />
      </button>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {heroSlides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
              i === current ? "bg-primary-foreground w-8" : "bg-primary-foreground/40"
            }`}
          />
        ))}
      </div>
    </section>
  );
};

/* ─── Lazy section hook ─── */
const useLazySection = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { rootMargin: "200px" }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return { ref, visible };
};

/* ─── Main Page ─── */
const Index = () => {
  const { data: products = [], isLoading } = useProducts();
  const bestSellers = products.filter((p) => p.bestSeller);
  const newArrivals = products.filter((p) => p.isNew);

  const shapesSection = useLazySection();
  const collectionsSection = useLazySection();
  const brandsSection = useLazySection();

  const testimonials = [
    { name: "Priya Sharma", text: "The virtual try-on feature is incredible! Found my perfect frames without leaving home.", rating: 5 },
    { name: "Rahul Verma", text: "Best quality eyeglasses at unbeatable prices. Customer service is top-notch too.", rating: 5 },
    { name: "Ananya Patel", text: "Love the glassmorphism design of the website. Feels premium and futuristic!", rating: 4 },
  ];

  return (
    <PageTransition>
      <div className="min-h-screen bg-background overflow-x-hidden">
        <Navbar />

        <div className="pt-16">
          <HeroCarousel />
        </div>

        {/* TOP CATEGORIES */}
        <section className="py-10 border-b border-border">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-center gap-6 md:gap-12 overflow-x-auto pb-2 scrollbar-hide">
              {topCategories.map((cat) => (
                <Link key={cat.id} to={cat.link} className="flex flex-col items-center gap-2 min-w-[80px] group">
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-muted flex items-center justify-center text-2xl md:text-3xl group-hover:bg-primary/10 transition-colors"
                  >
                    {cat.icon}
                  </motion.div>
                  <span className="text-xs md:text-sm font-medium text-foreground text-center">{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FREE LENS REPLACEMENT BANNER */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <ScrollReveal>
              <div className="rounded-3xl overflow-hidden relative bg-gradient-to-br from-primary via-primary/90 to-secondary p-8 md:p-12 text-center">
                <h2 className="font-display text-3xl md:text-5xl font-black text-primary-foreground mb-2 uppercase tracking-tight">
                  Free Lens Replacement
                </h2>
                <p className="text-primary-foreground/70 text-lg">Any Frame | Any Power | Any Reason</p>
                <Link to="/products" className="inline-block mt-6">
                  <Button variant="outline" className="rounded-xl bg-primary-foreground text-foreground font-display font-semibold px-8 h-12 border-0 hover:bg-primary-foreground/90">
                    Shop Now
                  </Button>
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* FRAME SHAPES with real images */}
        <section ref={shapesSection.ref} className="py-12 container mx-auto px-4 cv-auto">
          <ScrollReveal>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-8">
              Get the Perfect Shape – Eyeglasses
            </h2>
          </ScrollReveal>

          <div className="flex gap-4 md:gap-8 overflow-x-auto pb-4 scrollbar-hide">
            {!shapesSection.visible ? (
              <ShapeSkeleton count={6} />
            ) : (
              frameShapes.map((shape) => (
                <Link
                  key={shape.shape}
                  to={`/products?shape=${shape.shape}`}
                  className="flex flex-col items-center gap-3 min-w-[100px] md:min-w-[130px] group"
                >
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden bg-muted/50 group-hover:ring-2 ring-primary/40 transition-all"
                  >
                    <OptimizedImage
                      src={shape.image}
                      alt={shape.name}
                      className="w-full h-full object-cover"
                      wrapperClassName="w-full h-full"
                    />
                  </motion.div>
                  <span className="text-sm font-medium text-foreground">{shape.name}</span>
                </Link>
              ))
            )}
          </div>
        </section>

        {/* TRENDING / BESTSELLERS */}
        <section className="py-12 container mx-auto px-4 cv-auto">
          <ScrollReveal>
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">#Trending</h2>
              <Link to="/products" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
                View All <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </ScrollReveal>

          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              <ProductGridSkeleton count={3} />
            ) : (
              bestSellers.map((product) => (
                <StaggerItem key={product.id}>
                  <ProductCard product={product} />
                </StaggerItem>
              ))
            )}
          </StaggerContainer>
        </section>

        {/* EXCLUSIVELY AT VISIONX */}
        <section ref={collectionsSection.ref} className="py-12 container mx-auto px-4 cv-auto">
          <ScrollReveal>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-8">
              Exclusively at VisionX
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {!collectionsSection.visible ? (
              <CollectionGridSkeleton count={6} />
            ) : (
              <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 col-span-full">
                {collections.map((col) => (
                  <StaggerItem key={col.title}>
                    <Link to="/products">
                      <motion.div
                        whileHover={{ y: -4 }}
                        className="rounded-2xl overflow-hidden h-52 md:h-60 relative cursor-pointer group"
                      >
                        <OptimizedImage
                          src={col.image}
                          alt={col.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          wrapperClassName="absolute inset-0"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/20 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-6 z-10">
                          <h3 className="font-display text-xl font-bold text-primary-foreground">{col.title}</h3>
                          <p className="text-primary-foreground/70 text-sm">{col.subtitle}</p>
                        </div>
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                          <ChevronRight className="w-5 h-5 text-primary-foreground" />
                        </div>
                      </motion.div>
                    </Link>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            )}
          </div>
        </section>

        {/* OUR BRANDS */}
        <section ref={brandsSection.ref} className="py-12 container mx-auto px-4 cv-auto">
          <ScrollReveal>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-8">Our Brands</h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {!brandsSection.visible ? (
              <BrandGridSkeleton count={6} />
            ) : (
              <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 col-span-full">
                {brands.map((brand) => (
                  <StaggerItem key={brand.name}>
                    <Link to="/products">
                      <motion.div
                        whileHover={{ y: -4, scale: 1.01 }}
                        className="rounded-2xl overflow-hidden h-48 relative group"
                      >
                        <OptimizedImage
                          src={brand.image}
                          alt={brand.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          wrapperClassName="absolute inset-0"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/20 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-6 z-10 flex items-end justify-between">
                          <div>
                            <h3 className="font-display text-lg font-bold text-primary-foreground uppercase tracking-wide">
                              {brand.name}
                            </h3>
                            <p className="text-primary-foreground/70 text-sm">{brand.tagline}</p>
                          </div>
                          <span className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-primary-foreground/20 text-primary-foreground text-xs font-medium backdrop-blur-sm group-hover:bg-primary-foreground/30 transition-colors">
                            Shop <ChevronRight className="w-3 h-3" />
                          </span>
                        </div>
                      </motion.div>
                    </Link>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            )}
          </div>
        </section>

        {/* VIRTUAL TRY-ON PROMO */}
        <section className="py-12 cv-auto">
          <div className="container mx-auto px-4">
            <ScrollReveal direction="scale">
              <div className="rounded-3xl overflow-hidden relative" style={{ background: "var(--gradient-dark)" }}>
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-primary/30 blur-[100px]" />
                  <div className="absolute bottom-10 right-10 w-72 h-72 rounded-full bg-secondary/30 blur-[100px]" />
                </div>
                <div className="relative z-10 p-10 md:p-16 text-center">
                  <motion.span
                    animate={{ y: [0, -10, 0], rotate: [0, 5, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="text-5xl mb-6 block"
                  >
                    👓
                  </motion.span>
                  <h2 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-4">
                    Virtual Try-On
                  </h2>
                  <p className="text-primary-foreground/60 max-w-lg mx-auto mb-8 leading-relaxed">
                    Use your camera to try on glasses virtually. Our AI analyzes your face shape and recommends the perfect frames.
                  </p>
                  <Link to="/try-on">
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} className="inline-block">
                      <Button size="lg" className="rounded-xl gradient-bg text-primary-foreground border-0 font-display font-semibold glow px-8 h-12">
                        Try Now — It's Free <Sparkles className="w-4 h-4 ml-2" />
                      </Button>
                    </motion.div>
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* NEW ARRIVALS */}
        <section className="py-12 container mx-auto px-4 cv-auto">
          <ScrollReveal>
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">New Arrivals</h2>
              <Link to="/products" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
                View All <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </ScrollReveal>

          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              <ProductGridSkeleton count={3} />
            ) : (
              newArrivals.map((product) => (
                <StaggerItem key={product.id}>
                  <ProductCard product={product} />
                </StaggerItem>
              ))
            )}
          </StaggerContainer>
        </section>

        {/* FREE EYE CHECK UP */}
        <section className="py-12 container mx-auto px-4 cv-auto">
          <ScrollReveal>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-8">
              Get a FREE Eye Check Up
            </h2>
          </ScrollReveal>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: <Eye className="w-6 h-6" />, title: "Visit Nearest Store", subtitle: "Walk in for quick eye test", link: "/products" },
              { icon: <Home className="w-6 h-6" />, title: "Schedule at Home", subtitle: "Try 150+ frames at home", link: "/products" },
              { icon: <Smartphone className="w-6 h-6" />, title: "Take an Online Eye Test", subtitle: "Anytime, anywhere", link: "/try-on" },
            ].map((item) => (
              <StaggerItem key={item.title}>
                <Link to={item.link}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    className="glass-card rounded-2xl overflow-hidden group cursor-pointer"
                  >
                    <div className="h-48 bg-muted overflow-hidden">
                      <OptimizedImage
                        src={eyeCheckup}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        wrapperClassName="w-full h-full"
                      />
                    </div>
                    <div className="p-5 flex items-center justify-between">
                      <div>
                        <h3 className="font-display font-bold text-foreground">{item.title}</h3>
                        <p className="text-sm text-muted-foreground">{item.subtitle}</p>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                        <ArrowRight className="w-4 h-4 text-foreground" />
                      </div>
                    </div>
                  </motion.div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>

        {/* TESTIMONIALS */}
        <section className="py-12 container mx-auto px-4 cv-auto">
          <ScrollReveal>
            <div className="text-center mb-10">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">What Customers Say</h2>
              <p className="text-muted-foreground">Trusted by thousands of happy customers</p>
            </div>
          </ScrollReveal>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <StaggerItem key={t.name}>
                <motion.div whileHover={{ y: -4 }} className="glass-card rounded-2xl p-6">
                  <div className="flex gap-0.5 mb-4">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-foreground/80 text-sm leading-relaxed mb-4">"{t.text}"</p>
                  <p className="font-display font-semibold text-sm text-foreground">{t.name}</p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>

        <Footer />
      </div>
    </PageTransition>
  );
};

export default Index;
