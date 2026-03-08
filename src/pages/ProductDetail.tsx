import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Heart, ShoppingCart, Star, Shield, Eye, Sun, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useProduct, useProducts } from "@/hooks/useProducts";
import { useProductImages } from "@/hooks/useProductImages";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import ProductCard from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import ProductReviews from "@/components/ProductReviews";

const ProductDetail = () => {
  const { id } = useParams();
  const { data: product, isLoading } = useProduct(id);
  const { data: galleryData = [] } = useProductImages(id);
  const { data: allProducts = [] } = useProducts();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [selectedColor, setSelectedColor] = useState(0);
  const [selectedLens, setSelectedLens] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const wishlisted = product ? isInWishlist(product.id) : false;

  // Build gallery: use uploaded gallery images if available, fallback to main image
  const galleryImages = product
    ? galleryData.length > 0
      ? galleryData.map((img) => img.image_url)
      : [product.image]
    : [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 pb-20 container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <Skeleton className="aspect-square rounded-3xl" />
            <div className="space-y-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-8 w-40" />
              <Skeleton className="h-20 w-full" />
              <div className="flex gap-3">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <Skeleton className="h-10 w-10 rounded-xl" />
                <Skeleton className="h-10 w-10 rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Navbar />
        <div className="text-center">
          <p className="text-4xl mb-4">😕</p>
          <p className="font-display font-bold text-xl text-foreground">Product not found</p>
          <Link to="/products" className="text-primary text-sm mt-2 inline-block">Back to catalog</Link>
        </div>
      </div>
    );
  }

  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  const related = allProducts.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 3);

  const toggleLens = (lens: string) => {
    setSelectedLens((prev) => prev.includes(lens) ? prev.filter((l) => l !== lens) : [...prev, lens]);
  };

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedLens, selectedColor);
    toast.success(`${product.name} added to cart`);
  };

  const handleToggleWishlist = () => {
    toggleWishlist(product);
    toast.success(wishlisted ? "Removed from wishlist" : `${product.name} added to wishlist`);
  };

  const lensIcons: Record<string, typeof Shield> = {
    "Anti-Glare": Shield,
    "Blue Light Block": Eye,
    "UV Protection": Sun,
    "UV400": Sun,
    "Polarized": Eye,
    "Gradient Tint": Eye,
    "Progressive": Eye,
    "Photochromic": Sun,
    "Scratch Resistant": Shield,
    "Impact Resistant": Shield,
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-24 pb-20 container mx-auto px-4">
        {/* Breadcrumb */}
        <Link to="/products" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8">
          <ArrowLeft className="w-4 h-4" /> Back to catalog
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Product Image Gallery */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-3"
          >
            {/* Main image */}
            <div className="glass-card rounded-3xl aspect-square flex items-center justify-center p-10 relative overflow-hidden group">
              <div className="absolute inset-0 opacity-30">
                <div className="absolute top-0 left-0 w-48 h-48 rounded-full bg-primary/20 blur-[80px]" />
                <div className="absolute bottom-0 right-0 w-48 h-48 rounded-full bg-secondary/20 blur-[80px]" />
              </div>

              {/* Navigation arrows */}
              {galleryImages.length > 1 && (
                <>
                  <button
                    onClick={() => setSelectedImageIndex((i) => (i - 1 + galleryImages.length) % galleryImages.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-xl glass-card opacity-0 group-hover:opacity-100 transition-opacity text-foreground/70 hover:text-foreground"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setSelectedImageIndex((i) => (i + 1) % galleryImages.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-xl glass-card opacity-0 group-hover:opacity-100 transition-opacity text-foreground/70 hover:text-foreground"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedImageIndex}
                  src={galleryImages[selectedImageIndex]}
                  alt={`${product.name} - view ${selectedImageIndex + 1}`}
                  className="w-4/5 h-4/5 object-contain relative z-10"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                />
              </AnimatePresence>

              {/* Image counter */}
              {galleryImages.length > 1 && (
                <span className="absolute bottom-4 right-4 z-20 px-2.5 py-1 rounded-lg glass-card text-[10px] font-semibold text-muted-foreground">
                  {selectedImageIndex + 1} / {galleryImages.length}
                </span>
              )}
            </div>

            {/* Thumbnail strip */}
            {galleryImages.length > 1 && (
              <div className="flex gap-2 justify-center">
                {galleryImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImageIndex(i)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all duration-200 flex items-center justify-center p-1.5 ${
                      i === selectedImageIndex
                        ? "border-primary ring-2 ring-primary/20 bg-card"
                        : "border-border/50 bg-muted/30 hover:border-border"
                    }`}
                  >
                    <img src={img} alt={`View ${i + 1}`} className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex flex-col"
          >
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest mb-2">{product.brand}</p>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i < Math.floor(product.rating) ? "fill-amber-400 text-amber-400" : "text-border"}`}
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-foreground">{product.rating}</span>
              <span className="text-sm text-muted-foreground">({product.reviews} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-3 mb-6">
              <span className="font-display text-3xl font-bold text-foreground">₹{product.price.toLocaleString()}</span>
              <span className="text-lg text-muted-foreground line-through">₹{product.originalPrice.toLocaleString()}</span>
              <span className="px-2 py-1 rounded-lg bg-destructive/10 text-destructive text-xs font-bold">-{discount}%</span>
            </div>

            <p className="text-foreground/70 text-sm leading-relaxed mb-6">{product.description}</p>

            {/* Frame Color */}
            <div className="mb-6">
              <p className="text-sm font-medium text-foreground mb-3">Frame Color</p>
              <div className="flex gap-3">
                {product.colors.map((color, i) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(i)}
                    className={`w-10 h-10 rounded-xl transition-all duration-300 ${
                      selectedColor === i ? "ring-2 ring-primary ring-offset-2 ring-offset-background scale-110" : "hover:scale-105"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Lens Options */}
            <div className="mb-6">
              <p className="text-sm font-medium text-foreground mb-3">Lens Options</p>
              <div className="flex flex-wrap gap-2">
                {product.lensOptions.map((lens) => {
                  const Icon = lensIcons[lens] || Shield;
                  const isSelected = selectedLens.includes(lens);
                  return (
                    <button
                      key={lens}
                      onClick={() => toggleLens(lens)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium transition-all duration-300 ${
                        isSelected
                          ? "gradient-bg text-primary-foreground glow"
                          : "glass-card text-foreground/70 hover:text-foreground"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {lens}
                      {isSelected && <Check className="w-3 h-3" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Actions */}
            <div className="flex items-center gap-4 mb-6">
              <div className="glass-card rounded-xl flex items-center">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-3 text-foreground/70 hover:text-foreground">-</button>
                <span className="px-3 font-medium text-foreground">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="px-4 py-3 text-foreground/70 hover:text-foreground">+</button>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                size="lg"
                onClick={handleAddToCart}
                className="flex-1 rounded-xl gradient-bg text-primary-foreground border-0 font-display font-semibold glow h-12"
              >
                <ShoppingCart className="w-4 h-4 mr-2" /> Add to Cart
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleToggleWishlist}
                className={`rounded-xl glass-card border-border hover:bg-muted h-12 px-4 ${
                  wishlisted ? "text-destructive" : "text-foreground"
                }`}
              >
                <Heart className={`w-5 h-5 ${wishlisted ? "fill-current" : ""}`} />
              </Button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-3 mt-8">
              {[
                { icon: "🚚", label: "Free Shipping" },
                { icon: "↩️", label: "Easy Returns" },
                { icon: "🛡️", label: "1 Year Warranty" },
              ].map((f) => (
                <div key={f.label} className="glass-card rounded-xl p-3 text-center">
                  <span className="text-lg">{f.icon}</span>
                  <p className="text-[10px] text-muted-foreground mt-1">{f.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Reviews */}
        <ProductReviews productId={product.id} />

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-20">
            <h2 className="font-display text-2xl font-bold text-foreground mb-8">You May Also Like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default ProductDetail;
