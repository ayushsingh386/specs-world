import { motion } from "framer-motion";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { Link } from "react-router-dom";
import type { Product } from "@/data/products";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { toast } from "sonner";

interface ProductCardProps {
  product: Product;
  index?: number;
}

const ProductCard = ({ product, index = 0 }: ProductCardProps) => {
  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const wishlisted = isInWishlist(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart(product);
    toast.success(`${product.name} added to cart`);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleWishlist(product);
    toast.success(wishlisted ? `Removed from wishlist` : `${product.name} added to wishlist`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
    >
      <Link to={`/product/${product.id}`} className="group block">
        <div className="glass-card-hover rounded-2xl overflow-hidden">
          {/* Image */}
          <div className="relative aspect-square overflow-hidden bg-muted/30 p-6 flex items-center justify-center">
            <motion.img
              src={product.image}
              alt={product.name}
              className="w-4/5 h-4/5 object-contain transition-transform duration-700 group-hover:scale-110"
              loading="lazy"
            />

            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-1">
              {product.bestSeller && (
                <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg gradient-bg text-primary-foreground">
                  Bestseller
                </span>
              )}
              {product.isNew && (
                <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg bg-accent text-accent-foreground">
                  New
                </span>
              )}
              {discount > 0 && (
                <span className="px-2 py-1 text-[10px] font-bold rounded-lg bg-destructive text-destructive-foreground">
                  -{discount}%
                </span>
              )}
            </div>

            {/* Quick actions */}
            <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <button
                onClick={handleToggleWishlist}
                className={`p-2 rounded-xl glass-card transition-colors ${
                  wishlisted ? "text-destructive" : "text-foreground/70 hover:text-destructive"
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlisted ? "fill-current" : ""}`} />
              </button>
              <button
                onClick={handleAddToCart}
                className="p-2 rounded-xl glass-card text-foreground/70 hover:text-primary transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Info */}
          <div className="p-4">
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">{product.brand}</p>
            <h3 className="font-display font-semibold text-foreground text-sm leading-tight mb-2">{product.name}</h3>

            {/* Rating */}
            <div className="flex items-center gap-1 mb-2">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="text-xs font-medium text-foreground">{product.rating}</span>
              <span className="text-xs text-muted-foreground">({product.reviews})</span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-foreground">₹{product.price.toLocaleString()}</span>
              <span className="text-sm text-muted-foreground line-through">₹{product.originalPrice.toLocaleString()}</span>
            </div>

            {/* Colors */}
            <div className="flex items-center gap-1.5 mt-3">
              {product.colors.map((color) => (
                <span
                  key={color}
                  className="w-4 h-4 rounded-full border-2 border-border"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;
