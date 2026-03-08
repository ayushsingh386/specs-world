import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import heroBg from "@/assets/hero-bg.jpg";
import { categories } from "@/data/products";
import { useProducts } from "@/hooks/useProducts";
import ProductCard from "@/components/ProductCard";
import { ProductGridSkeleton } from "@/components/ProductCardSkeleton";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";

const Index = () => {
  const { data: products = [], isLoading } = useProducts();
  const bestSellers = products.filter((p) => p.bestSeller);
  const newArrivals = products.filter((p) => p.isNew);

  const testimonials = [
    { name: "Priya Sharma", text: "The virtual try-on feature is incredible! Found my perfect frames without leaving home.", rating: 5 },
    { name: "Rahul Verma", text: "Best quality eyeglasses at unbeatable prices. Customer service is top-notch too.", rating: 5 },
    { name: "Ananya Patel", text: "Love the glassmorphism design of the website. Feels premium and futuristic!", rating: 4 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* HERO */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBg} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/50 to-transparent" />
        </div>

        <div className="container mx-auto px-4 relative z-10 pt-20">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-card text-primary-foreground text-xs font-medium mb-6">
                <Sparkles className="w-3.5 h-3.5" /> AI-Powered Virtual Try-On
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="font-display text-5xl md:text-7xl font-bold text-primary-foreground leading-tight mb-6"
            >
              See the World
              <br />
              <span className="gradient-text">in Style</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-lg text-primary-foreground/70 mb-8 max-w-lg leading-relaxed"
            >
              Discover premium eyewear with AI-powered face shape analysis and virtual try-on. 
              Find your perfect frames from the comfort of home.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="flex flex-wrap gap-4"
            >
              <Link to="/products">
                <Button size="lg" className="rounded-xl gradient-bg text-primary-foreground border-0 font-display font-semibold glow px-8 h-12">
                  Shop Now <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Button
                size="lg"
                variant="outline"
                onClick={() => toast.info("Virtual Try-On coming soon! Stay tuned.")}
                className="rounded-xl glass-card text-primary-foreground border-primary-foreground/20 font-display font-semibold px-8 h-12 hover:bg-primary-foreground/10"
              >
                Try Virtually
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.6 }}
              className="flex gap-8 mt-12"
            >
              {[
                { value: "10K+", label: "Frames" },
                { value: "50K+", label: "Happy Customers" },
                { value: "4.8", label: "Rating" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-2xl font-bold text-primary-foreground">{stat.value}</p>
                  <p className="text-xs text-primary-foreground/50">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="py-20 container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">Shop by Category</h2>
          <p className="text-muted-foreground">Find the perfect eyewear for every need</p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Link
                to={`/products?category=${cat.id}`}
                className="glass-card-hover rounded-2xl p-6 md:p-8 flex flex-col items-center text-center group"
              >
                <span className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">{cat.icon}</span>
                <h3 className="font-display font-semibold text-foreground text-sm md:text-base mb-1">{cat.name}</h3>
                <p className="text-xs text-muted-foreground">{cat.description}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* BESTSELLERS */}
      <section className="py-20 container mx-auto px-4">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">Bestsellers</h2>
            <p className="text-muted-foreground">Most loved frames by our customers</p>
          </div>
          <Link to="/products" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <ProductGridSkeleton count={3} />
          ) : (
            bestSellers.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))
          )}
        </div>
      </section>

      {/* VIRTUAL TRY-ON PROMO */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="rounded-3xl overflow-hidden relative" style={{ background: "var(--gradient-dark)" }}>
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-primary/30 blur-[100px]" />
              <div className="absolute bottom-10 right-10 w-72 h-72 rounded-full bg-secondary/30 blur-[100px]" />
            </div>

            <div className="relative z-10 p-10 md:p-16 text-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
              >
                <span className="text-5xl mb-6 block">👓</span>
                <h2 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-4">
                  Virtual Try-On
                </h2>
                <p className="text-primary-foreground/60 max-w-lg mx-auto mb-8 leading-relaxed">
                  Use your camera to try on glasses virtually. Our AI analyzes your face shape 
                  and recommends the perfect frames.
                </p>
                <Button
                  size="lg"
                  onClick={() => toast.info("Virtual Try-On coming soon! Stay tuned.")}
                  className="rounded-xl gradient-bg text-primary-foreground border-0 font-display font-semibold glow px-8 h-12"
                >
                  Try Now — It's Free <Sparkles className="w-4 h-4 ml-2" />
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="py-20 container mx-auto px-4">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">New Arrivals</h2>
            <p className="text-muted-foreground">Fresh styles just landed</p>
          </div>
          <Link to="/products" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <ProductGridSkeleton count={3} />
          ) : (
            newArrivals.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))
          )}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">What Customers Say</h2>
          <p className="text-muted-foreground">Trusted by thousands of happy customers</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="glass-card rounded-2xl p-6"
            >
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <span key={j} className="text-amber-400 text-sm">★</span>
                ))}
              </div>
              <p className="text-foreground/80 text-sm leading-relaxed mb-4">"{t.text}"</p>
              <p className="font-display font-semibold text-sm text-foreground">{t.name}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
