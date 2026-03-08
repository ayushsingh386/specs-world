import { memo } from "react";
import { motion } from "framer-motion";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { Link } from "react-router-dom";
import type { Product } from "@/data/products";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import OptimizedImage from "@/components/OptimizedImage";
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
    <Link to={`/product/${product.id}`} className="group block">
      <motion.div
        whileHover={{ y: -6 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="glass-card rounded-2xl overflow-hidden transition-shadow duration-500 hover:shadow-[var(--shadow-elevated)]"
      >
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-muted/30 p-6 flex items-center justify-center">
          <motion.div
            whileHover={{ scale: 1.08 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="w-4/5 h-4/5"
          >
            <OptimizedImage
              src={product.image}
              alt={product.name}
              className="w-full h-full object-contain"
              wrapperClassName="w-full h-full"
            />
          </motion.div>

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1">
            {product.bestSeller && (
              <motion.span
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg gradient-bg text-primary-foreground"
              >
                Bestseller
              </motion.span>
            )}
            {product.isNew && (
              <motion.span
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg bg-accent text-accent-foreground"
              >
                New
              </motion.span>
            )}
            {discount > 0 && (
              <span className="px-2 py-1 text-[10px] font-bold rounded-lg bg-destructive text-destructive-foreground">
                -{discount}%
              </span>
            )}
          </div>

          {/* Quick actions */}
          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
            <motion.button
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleToggleWishlist}
              className={`p-2 rounded-xl glass-card transition-colors ${
                wishlisted ? "text-destructive" : "text-foreground/70 hover:text-destructive"
              }`}
            >
              <Heart className={`w-4 h-4 ${wishlisted ? "fill-current" : ""}`} />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleAddToCart}
              className="p-2 rounded-xl glass-card text-foreground/70 hover:text-primary transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
            </motion.button>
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
              <motion.span
                key={color}
                whileHover={{ scale: 1.3 }}
                className="w-4 h-4 rounded-full border-2 border-border"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </Link>
  );
};

export default memo(ProductCard);
