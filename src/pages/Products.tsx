import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useProducts } from "@/hooks/useProducts";
import ProductCard from "@/components/ProductCard";
import { ProductGridSkeleton } from "@/components/ProductCardSkeleton";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const Products = () => {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";
  const initialSearch = searchParams.get("search") || "";

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [gender, setGender] = useState("all");
  const [shape, setShape] = useState("all");
  const [sortBy, setSortBy] = useState("popular");
  const [showFilters, setShowFilters] = useState(false);

  const { data: products = [], isLoading } = useProducts();

  const filtered = useMemo(() => {
    let result = [...products];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
      );
    }
    if (category !== "all") result = result.filter((p) => p.category === category);
    if (gender !== "all") result = result.filter((p) => p.gender === gender);
    if (shape !== "all") result = result.filter((p) => p.frameShape === shape);

    switch (sortBy) {
      case "price-low": result.sort((a, b) => a.price - b.price); break;
      case "price-high": result.sort((a, b) => b.price - a.price); break;
      case "rating": result.sort((a, b) => b.rating - a.rating); break;
      case "newest": result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0)); break;
    }

    return result;
  }, [products, search, category, gender, shape, sortBy]);

  const FilterChip = ({ label, value, current, onChange }: { label: string; value: string; current: string; onChange: (v: string) => void }) => (
    <button
      onClick={() => onChange(value)}
      className={`px-4 py-2 rounded-xl text-xs font-medium transition-all duration-300 ${
        current === value
          ? "gradient-bg text-primary-foreground glow"
          : "glass-card text-foreground/70 hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-24 pb-20 container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
            {category !== "all" ? categories[category] || "All Frames" : "All Frames"}
          </h1>
          <p className="text-muted-foreground">{filtered.length} products found</p>
        </motion.div>

        {/* Search & Filter Toggle */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search frames, brands..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl glass-card text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 rounded-xl flex items-center gap-2 text-sm font-medium transition-all ${
              showFilters ? "gradient-bg text-primary-foreground" : "glass-card text-foreground/70"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="glass-card rounded-2xl p-6 mb-6 space-y-4"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display font-semibold text-foreground">Filters</h3>
              <button onClick={() => { setCategory("all"); setGender("all"); setShape("all"); }} className="text-xs text-primary">
                Clear All
              </button>
            </div>

            <div>
              <p className="text-xs text-muted-foreground mb-2 font-medium">Category</p>
              <div className="flex flex-wrap gap-2">
                {[["all", "All"], ["computer", "Computer"], ["sunglasses", "Sunglasses"], ["reading", "Reading"], ["kids", "Kids"]].map(([v, l]) => (
                  <FilterChip key={v} label={l} value={v} current={category} onChange={setCategory} />
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs text-muted-foreground mb-2 font-medium">Gender</p>
              <div className="flex flex-wrap gap-2">
                {[["all", "All"], ["men", "Men"], ["women", "Women"], ["unisex", "Unisex"]].map(([v, l]) => (
                  <FilterChip key={v} label={l} value={v} current={gender} onChange={setGender} />
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs text-muted-foreground mb-2 font-medium">Frame Shape</p>
              <div className="flex flex-wrap gap-2">
                {[["all", "All"], ["rectangular", "Rectangle"], ["round", "Round"], ["cat-eye", "Cat-Eye"], ["aviator", "Aviator"], ["wayfarer", "Wayfarer"]].map(([v, l]) => (
                  <FilterChip key={v} label={l} value={v} current={shape} onChange={setShape} />
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs text-muted-foreground mb-2 font-medium">Sort By</p>
              <div className="flex flex-wrap gap-2">
                {[["popular", "Popular"], ["price-low", "Price: Low"], ["price-high", "Price: High"], ["rating", "Top Rated"], ["newest", "Newest"]].map(([v, l]) => (
                  <FilterChip key={v} label={l} value={v} current={sortBy} onChange={setSortBy} />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Product Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <ProductGridSkeleton count={8} />
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-4xl mb-4">🔍</p>
            <p className="font-display font-semibold text-foreground text-lg">No frames found</p>
            <p className="text-muted-foreground text-sm mt-1">Try adjusting your filters</p>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

const categories: Record<string, string> = {
  computer: "Computer Glasses",
  sunglasses: "Sunglasses",
  reading: "Reading Glasses",
  kids: "Kids Glasses",
};

export default Products;
