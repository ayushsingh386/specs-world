import { Suspense, lazy } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import heroBg from "@/assets/hero-bg.jpg";
import { categories } from "@/data/products";
import { useProducts } from "@/hooks/useProducts";
import ProductCard from "@/components/ProductCard";
import { ProductGridSkeleton } from "@/components/ProductCardSkeleton";
import OptimizedImage from "@/components/OptimizedImage";
import { ScrollReveal, StaggerContainer, StaggerItem, Parallax, PageTransition } from "@/components/ScrollAnimations";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useRef } from "react";

const Scene3D = lazy(() => import("@/components/Scene3D"));

const Index = () => {
  const { data: products = [], isLoading } = useProducts();
  const bestSellers = products.filter((p) => p.bestSeller);
  const newArrivals = products.filter((p) => p.isNew);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const testimonials = [
    { name: "Priya Sharma", text: "The virtual try-on feature is incredible! Found my perfect frames without leaving home.", rating: 5 },
    { name: "Rahul Verma", text: "Best quality eyeglasses at unbeatable prices. Customer service is top-notch too.", rating: 5 },
    { name: "Ananya Patel", text: "Love the glassmorphism design of the website. Feels premium and futuristic!", rating: 4 },
  ];

  return (
    <PageTransition>
      <div className="min-h-screen bg-background overflow-x-hidden">
        <Navbar />

        {/* HERO */}
        <section ref={heroRef} className="relative min-h-screen flex items-center overflow-hidden">
          <motion.div className="absolute inset-0" style={{ y: heroY }}>
            <OptimizedImage
              src={heroBg}
              alt="Hero background"
              className="w-full h-full object-cover"
              wrapperClassName="w-full h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/50 to-transparent" />
          </motion.div>

          {/* 3D Scene overlay */}
          <div className="absolute inset-0 hidden lg:block">
            <Suspense fallback={null}>
              <Scene3D />
            </Suspense>
          </div>

          <motion.div style={{ opacity: heroOpacity }} className="container mx-auto px-4 relative z-10 pt-20">
            <div className="max-w-2xl">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-card text-primary-foreground text-xs font-medium mb-6">
                  <Sparkles className="w-3.5 h-3.5" /> AI-Powered Virtual Try-On
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="font-display text-5xl md:text-7xl font-bold text-primary-foreground leading-tight mb-6"
              >
                See the World
                <br />
                <motion.span
                  className="gradient-text inline-block"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  in Style
                </motion.span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="text-lg text-primary-foreground/70 mb-8 max-w-lg leading-relaxed"
              >
                Discover premium eyewear with AI-powered face shape analysis and virtual try-on. 
                Find your perfect frames from the comfort of home.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-wrap gap-4"
              >
                <Link to="/products">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                    <Button size="lg" className="rounded-xl gradient-bg text-primary-foreground border-0 font-display font-semibold glow px-8 h-12">
                      Shop Now <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </motion.div>
                </Link>
                <Link to="/try-on">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                    <Button size="lg" variant="outline" className="rounded-xl glass-card text-primary-foreground border-primary-foreground/20 font-display font-semibold px-8 h-12 hover:bg-primary-foreground/10">
                      Try Virtually
                    </Button>
                  </motion.div>
                </Link>
              </motion.div>

              {/* Stats */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.7 }}
                className="flex gap-8 mt-12"
              >
                {[
                  { value: "10K+", label: "Frames" },
                  { value: "50K+", label: "Happy Customers" },
                  { value: "4.8", label: "Rating" },
                ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 + i * 0.1 }}
                  >
                    <p className="font-display text-2xl font-bold text-primary-foreground">{stat.value}</p>
                    <p className="text-xs text-primary-foreground/50">{stat.label}</p>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
          >
            <div className="w-6 h-10 rounded-full border-2 border-primary-foreground/30 flex items-start justify-center p-1.5">
              <motion.div
                animate={{ y: [0, 16, 0] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                className="w-1.5 h-1.5 rounded-full bg-primary-foreground/60"
              />
            </div>
          </motion.div>
        </section>

        {/* CATEGORIES */}
        <section className="py-20 container mx-auto px-4">
          <ScrollReveal>
            <div className="text-center mb-12">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">Shop by Category</h2>
              <p className="text-muted-foreground">Find the perfect eyewear for every need</p>
            </div>
          </ScrollReveal>

          <StaggerContainer className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {categories.map((cat) => (
              <StaggerItem key={cat.id}>
                <Link
                  to={`/products?category=${cat.id}`}
                  className="glass-card-hover rounded-2xl p-6 md:p-8 flex flex-col items-center text-center group block"
                >
                  <motion.span
                    whileHover={{ scale: 1.2, rotate: 10 }}
                    transition={{ type: "spring", stiffness: 400 }}
                    className="text-4xl mb-4 block"
                  >
                    {cat.icon}
                  </motion.span>
                  <h3 className="font-display font-semibold text-foreground text-sm md:text-base mb-1">{cat.name}</h3>
                  <p className="text-xs text-muted-foreground">{cat.description}</p>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>

        {/* BESTSELLERS */}
        <section className="py-20 container mx-auto px-4">
          <ScrollReveal>
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">Bestsellers</h2>
                <p className="text-muted-foreground">Most loved frames by our customers</p>
              </div>
              <Link to="/products" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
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

        {/* VIRTUAL TRY-ON PROMO */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <ScrollReveal direction="scale">
              <div className="rounded-3xl overflow-hidden relative" style={{ background: "var(--gradient-dark)" }}>
                <div className="absolute inset-0 opacity-20">
                  <Parallax speed={0.3}>
                    <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-primary/30 blur-[100px]" />
                  </Parallax>
                  <Parallax speed={-0.3}>
                    <div className="absolute bottom-10 right-10 w-72 h-72 rounded-full bg-secondary/30 blur-[100px]" />
                  </Parallax>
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
                    Use your camera to try on glasses virtually. Our AI analyzes your face shape 
                    and recommends the perfect frames.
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
        <section className="py-20 container mx-auto px-4">
          <ScrollReveal>
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">New Arrivals</h2>
                <p className="text-muted-foreground">Fresh styles just landed</p>
              </div>
              <Link to="/products" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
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

        {/* TESTIMONIALS */}
        <section className="py-20 container mx-auto px-4">
          <ScrollReveal>
            <div className="text-center mb-12">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">What Customers Say</h2>
              <p className="text-muted-foreground">Trusted by thousands of happy customers</p>
            </div>
          </ScrollReveal>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <StaggerItem key={t.name}>
                <motion.div
                  whileHover={{ y: -4, boxShadow: "var(--shadow-elevated)" }}
                  transition={{ duration: 0.3 }}
                  className="glass-card rounded-2xl p-6"
                >
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <motion.span
                        key={j}
                        initial={{ opacity: 0, scale: 0 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: j * 0.1 }}
                        className="text-amber-400 text-sm"
                      >
                        ★
                      </motion.span>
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
