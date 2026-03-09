import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, ChevronDown, ChevronUp, Grid3X3, LayoutGrid, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useProducts } from "@/hooks/useProducts";
import ProductCard from "@/components/ProductCard";
import { ProductGridSkeleton } from "@/components/ProductCardSkeleton";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";

// ── Filter Section Component ──
const FilterSection = ({
  title,
  expanded,
  onToggle,
  children,
}: {
  title: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) => (
  <div className="border-b border-border/30 last:border-b-0">
    <button
      onClick={onToggle}
      className="flex items-center justify-between w-full py-3.5 px-1 text-sm font-semibold text-foreground hover:text-primary transition-colors"
    >
      {title}
      {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
    </button>
    <AnimatePresence>
      {expanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          <div className="pb-3 px-1 space-y-2">{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

// ── Filter Checkbox Item ──
const FilterCheckbox = ({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count?: number;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) => (
  <label className="flex items-center gap-2.5 cursor-pointer group py-0.5">
    <Checkbox checked={checked} onCheckedChange={onChange} className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary" />
    <span className={`text-sm transition-colors ${checked ? "text-foreground font-medium" : "text-muted-foreground group-hover:text-foreground"}`}>
      {label}
    </span>
    {count !== undefined && (
      <span className="text-xs text-muted-foreground/60 ml-auto">({count})</span>
    )}
  </label>
);

// ── Sort options ──
const sortOptions = [
  { value: "popular", label: "Popularity" },
  { value: "newest", label: "What's New" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "rating", label: "Customer Rating" },
];

const categoryOptions = [
  { value: "computer", label: "Computer Glasses" },
  { value: "sunglasses", label: "Sunglasses" },
  { value: "reading", label: "Reading Glasses" },
  { value: "kids", label: "Kids Glasses" },
];

const genderOptions = [
  { value: "men", label: "Men" },
  { value: "women", label: "Women" },
  { value: "unisex", label: "Unisex" },
];

const shapeOptions = [
  { value: "rectangular", label: "Rectangle" },
  { value: "round", label: "Round" },
  { value: "cat-eye", label: "Cat Eye" },
  { value: "aviator", label: "Aviator" },
  { value: "wayfarer", label: "Wayfarer" },
  { value: "oval", label: "Oval" },
];

const priceRanges = [
  { value: "0-999", label: "Under ₹999", min: 0, max: 999 },
  { value: "1000-2499", label: "₹1,000 – ₹2,499", min: 1000, max: 2499 },
  { value: "2500-4999", label: "₹2,500 – ₹4,999", min: 2500, max: 4999 },
  { value: "5000+", label: "₹5,000 & Above", min: 5000, max: Infinity },
];

const categoryTitles: Record<string, string> = {
  computer: "Computer Glasses",
  sunglasses: "Sunglasses",
  reading: "Reading Glasses",
  kids: "Kids Glasses",
};

// ── Main Component ──
const Products = () => {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "";
  const initialSearch = searchParams.get("search") || "";

  const [search, setSearch] = useState(initialSearch);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(initialCategory ? [initialCategory] : []);
  const [selectedGenders, setSelectedGenders] = useState<string[]>([]);
  const [selectedShapes, setSelectedShapes] = useState<string[]>([]);
  const [selectedPriceRanges, setSelectedPriceRanges] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("popular");
  const [gridCols, setGridCols] = useState<3 | 4>(4);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Expanded filter sections
  const [expanded, setExpanded] = useState({
    category: true,
    gender: true,
    shape: true,
    price: true,
  });

  const { data: products = [], isLoading } = useProducts();

  const toggleFilter = useCallback((arr: string[], val: string): string[] => {
    return arr.includes(val) ? arr.filter((v) => v !== val) : [...arr, val];
  }, []);

  // Count products per filter value
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    products.forEach((p) => {
      c[`cat_${p.category}`] = (c[`cat_${p.category}`] || 0) + 1;
      c[`gen_${p.gender}`] = (c[`gen_${p.gender}`] || 0) + 1;
      c[`shape_${p.frameShape}`] = (c[`shape_${p.frameShape}`] || 0) + 1;
      priceRanges.forEach((r) => {
        if (p.price >= r.min && p.price <= r.max) {
          c[`price_${r.value}`] = (c[`price_${r.value}`] || 0) + 1;
        }
      });
    });
    return c;
  }, [products]);

  const filtered = useMemo(() => {
    let result = [...products];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter((p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
    }
    if (selectedCategories.length > 0) result = result.filter((p) => selectedCategories.includes(p.category));
    if (selectedGenders.length > 0) result = result.filter((p) => selectedGenders.includes(p.gender));
    if (selectedShapes.length > 0) result = result.filter((p) => selectedShapes.includes(p.frameShape));
    if (selectedPriceRanges.length > 0) {
      const ranges = priceRanges.filter((r) => selectedPriceRanges.includes(r.value));
      result = result.filter((p) => ranges.some((r) => p.price >= r.min && p.price <= r.max));
    }

    switch (sortBy) {
      case "price-low": result.sort((a, b) => a.price - b.price); break;
      case "price-high": result.sort((a, b) => b.price - a.price); break;
      case "rating": result.sort((a, b) => b.rating - a.rating); break;
      case "newest": result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0)); break;
    }

    return result;
  }, [products, search, selectedCategories, selectedGenders, selectedShapes, selectedPriceRanges, sortBy]);

  const activeFilterCount = selectedCategories.length + selectedGenders.length + selectedShapes.length + selectedPriceRanges.length;

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedGenders([]);
    setSelectedShapes([]);
    setSelectedPriceRanges([]);
    setSearch("");
  };

  const pageTitle = selectedCategories.length === 1
    ? categoryTitles[selectedCategories[0]] || "All Frames"
    : "All Frames";

  // ── Sidebar content (shared between desktop & mobile) ──
  const filterContent = (
    <div className="space-y-0">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border/30">
        <h3 className="font-display font-bold text-foreground text-base">
          Filters
          {activeFilterCount > 0 && (
            <span className="ml-2 inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
              {activeFilterCount}
            </span>
          )}
        </h3>
        {activeFilterCount > 0 && (
          <button onClick={clearAllFilters} className="text-xs text-primary font-semibold hover:underline">
            Clear All
          </button>
        )}
      </div>

      <FilterSection title="Frame Type" expanded={expanded.category} onToggle={() => setExpanded((s) => ({ ...s, category: !s.category }))}>
        {categoryOptions.map((o) => (
          <FilterCheckbox
            key={o.value}
            label={o.label}
            count={counts[`cat_${o.value}`] || 0}
            checked={selectedCategories.includes(o.value)}
            onChange={() => setSelectedCategories((c) => toggleFilter(c, o.value))}
          />
        ))}
      </FilterSection>

      <FilterSection title="Gender" expanded={expanded.gender} onToggle={() => setExpanded((s) => ({ ...s, gender: !s.gender }))}>
        {genderOptions.map((o) => (
          <FilterCheckbox
            key={o.value}
            label={o.label}
            count={counts[`gen_${o.value}`] || 0}
            checked={selectedGenders.includes(o.value)}
            onChange={() => setSelectedGenders((c) => toggleFilter(c, o.value))}
          />
        ))}
      </FilterSection>

      <FilterSection title="Frame Shape" expanded={expanded.shape} onToggle={() => setExpanded((s) => ({ ...s, shape: !s.shape }))}>
        {shapeOptions.map((o) => (
          <FilterCheckbox
            key={o.value}
            label={o.label}
            count={counts[`shape_${o.value}`] || 0}
            checked={selectedShapes.includes(o.value)}
            onChange={() => setSelectedShapes((c) => toggleFilter(c, o.value))}
          />
        ))}
      </FilterSection>

      <FilterSection title="Price Range" expanded={expanded.price} onToggle={() => setExpanded((s) => ({ ...s, price: !s.price }))}>
        {priceRanges.map((o) => (
          <FilterCheckbox
            key={o.value}
            label={o.label}
            count={counts[`price_${o.value}`] || 0}
            checked={selectedPriceRanges.includes(o.value)}
            onChange={() => setSelectedPriceRanges((c) => toggleFilter(c, o.value))}
          />
        ))}
      </FilterSection>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-20">
        {/* ── Breadcrumb bar ── */}
        <div className="glass-card rounded-xl border-border/30">
          <div className="container mx-auto px-4 py-3">
            <p className="text-xs text-muted-foreground">
              Home / {pageTitle}
            </p>
          </div>
        </div>

        {/* ── Sort & toolbar bar ── */}
        <div className="sticky top-16 z-30 bg-background/95 backdrop-blur-md border-b border-border/50">
          <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h1 className="font-display text-lg md:text-xl font-bold text-foreground">
                {pageTitle}
              </h1>
              <span className="text-sm text-muted-foreground">
                ({filtered.length} products)
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Mobile filter toggle */}
              <button
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Sort dropdown */}
              <div className="hidden sm:flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-medium">Sort By:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="text-sm font-semibold text-foreground bg-transparent border-none focus:outline-none cursor-pointer pr-6"
                >
                  {sortOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>

              {/* Grid toggle */}
              <div className="hidden md:flex items-center gap-1 border border-border rounded-lg p-0.5">
                <button
                  onClick={() => setGridCols(3)}
                  className={`p-1.5 rounded transition-colors ${gridCols === 3 ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setGridCols(4)}
                  className={`p-1.5 rounded transition-colors ${gridCols === 4 ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Main layout ── */}
        <div className="container mx-auto px-4 py-6">
          <div className="flex gap-6">
            {/* ── Desktop Sidebar ── */}
            <aside className="hidden lg:block w-64 flex-shrink-0">
              <div className="sticky top-36">
                {/* Search */}
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search frames..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-9 pr-8 py-2.5 rounded-lg border border-border bg-card text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
                  />
                  {search && (
                    <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
                      <X className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />
                    </button>
                  )}
                </div>

                <ScrollArea className="h-[calc(100vh-220px)]">
                  <div className="pr-3">
                    {filterContent}
                  </div>
                </ScrollArea>
              </div>
            </aside>

            {/* ── Mobile Filter Drawer ── */}
            <AnimatePresence>
              {mobileFiltersOpen && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setMobileFiltersOpen(false)}
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                  />
                  <motion.div
                    initial={{ x: "-100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "-100%" }}
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    className="fixed left-0 top-0 bottom-0 w-80 max-w-[85vw] bg-background z-50 lg:hidden flex flex-col"
                  >
                    <div className="flex items-center justify-between p-4 border-b border-border">
                      <h2 className="font-display font-bold text-lg text-foreground">Filters</h2>
                      <button onClick={() => setMobileFiltersOpen(false)}>
                        <X className="w-5 h-5 text-muted-foreground" />
                      </button>
                    </div>

                    {/* Search on mobile */}
                    <div className="px-4 pt-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                          type="text"
                          placeholder="Search frames..."
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-border bg-card text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                      </div>
                    </div>

                    <ScrollArea className="flex-1 px-4 py-3">
                      {filterContent}
                    </ScrollArea>

                    {/* Mobile sort */}
                    <div className="p-4 border-t border-border space-y-3">
                      <div>
                        <p className="text-xs text-muted-foreground font-medium mb-1.5">Sort By</p>
                        <select
                          value={sortBy}
                          onChange={(e) => setSortBy(e.target.value)}
                          className="w-full text-sm font-medium text-foreground bg-card border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
                        >
                          {sortOptions.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </div>
                      <button
                        onClick={() => setMobileFiltersOpen(false)}
                        className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors"
                      >
                        Show {filtered.length} Results
                      </button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            {/* ── Product Grid ── */}
            <main className="flex-1 min-w-0">
              {/* Active filter chips */}
              {activeFilterCount > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {selectedCategories.map((v) => (
                    <FilterChip key={v} label={categoryOptions.find((o) => o.value === v)?.label || v} onRemove={() => setSelectedCategories((c) => c.filter((x) => x !== v))} />
                  ))}
                  {selectedGenders.map((v) => (
                    <FilterChip key={v} label={genderOptions.find((o) => o.value === v)?.label || v} onRemove={() => setSelectedGenders((c) => c.filter((x) => x !== v))} />
                  ))}
                  {selectedShapes.map((v) => (
                    <FilterChip key={v} label={shapeOptions.find((o) => o.value === v)?.label || v} onRemove={() => setSelectedShapes((c) => c.filter((x) => x !== v))} />
                  ))}
                  {selectedPriceRanges.map((v) => (
                    <FilterChip key={v} label={priceRanges.find((o) => o.value === v)?.label || v} onRemove={() => setSelectedPriceRanges((c) => c.filter((x) => x !== v))} />
                  ))}
                  <button onClick={clearAllFilters} className="text-xs text-primary font-semibold px-2 py-1 hover:underline">
                    Clear All
                  </button>
                </div>
              )}

              {isLoading ? (
                <div className={`grid grid-cols-2 ${gridCols === 3 ? "lg:grid-cols-3" : "lg:grid-cols-3 xl:grid-cols-4"} gap-4`}>
                  <ProductGridSkeleton count={8} />
                </div>
              ) : filtered.length > 0 ? (
                <div className={`grid grid-cols-2 ${gridCols === 3 ? "lg:grid-cols-3" : "lg:grid-cols-3 xl:grid-cols-4"} gap-4`}>
                  {filtered.map((product, i) => (
                    <ProductCard key={product.id} product={product} index={i} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20">
                  <p className="text-5xl mb-4">🔍</p>
                  <p className="font-display font-bold text-foreground text-xl mb-1">No frames found</p>
                  <p className="text-muted-foreground text-sm">Try adjusting your filters or search query</p>
                  <button onClick={clearAllFilters} className="mt-4 px-6 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors">
                    Clear All Filters
                  </button>
                </div>
              )}
            </main>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

// ── Active filter chip ──
const FilterChip = ({ label, onRemove }: { label: string; onRemove: () => void }) => (
  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
    {label}
    <button onClick={onRemove} className="hover:text-primary/70">
      <X className="w-3 h-3" />
    </button>
  </span>
);

export default Products;
