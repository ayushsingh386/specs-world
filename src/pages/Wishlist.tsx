import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Trash2, ArrowRight } from "lucide-react";
import { useWishlist } from "@/contexts/WishlistContext";
import { useCart } from "@/contexts/CartContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const Wishlist = () => {
  const { items, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = (product: typeof items[0]) => {
    addToCart(product);
    removeFromWishlist(product.id);
    toast.success(`${product.name} moved to cart`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-24 pb-20 container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">Wishlist</h1>
          <p className="text-muted-foreground">{items.length} item{items.length !== 1 ? "s" : ""} saved</p>
        </motion.div>

        {items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <Heart className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
            <p className="font-display font-semibold text-foreground text-lg mb-2">Your wishlist is empty</p>
            <p className="text-muted-foreground text-sm mb-6">Save your favorite frames to come back to later</p>
            <Link to="/products">
              <Button className="rounded-xl gradient-bg text-primary-foreground border-0 font-display font-semibold glow px-8 h-12">
                Explore Frames <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((product, i) => {
              const discount = product.originalPrice > product.price
                ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                : 0;

              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card-hover rounded-2xl overflow-hidden"
                >
                  <Link to={`/product/${product.id}`}>
                    <div className="relative aspect-square bg-muted/30 p-6 flex items-center justify-center">
                      <img src={product.image} alt={product.name} className="w-4/5 h-4/5 object-contain" />
                      {discount > 0 && (
                        <span className="absolute top-3 left-3 px-2 py-1 text-[10px] font-bold rounded-lg bg-destructive text-destructive-foreground">
                          -{discount}%
                        </span>
                      )}
                    </div>
                  </Link>

                  <div className="p-4">
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">{product.brand}</p>
                    <Link to={`/product/${product.id}`}>
                      <h3 className="font-display font-semibold text-foreground text-sm leading-tight mb-2">{product.name}</h3>
                    </Link>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="font-display font-bold text-foreground">₹{product.price.toLocaleString()}</span>
                      <span className="text-sm text-muted-foreground line-through">₹{product.originalPrice.toLocaleString()}</span>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleMoveToCart(product)}
                        size="sm"
                        className="flex-1 rounded-xl gradient-bg text-primary-foreground border-0 text-xs font-semibold h-9"
                      >
                        <ShoppingCart className="w-3.5 h-3.5 mr-1" /> Move to Cart
                      </Button>
                      <Button
                        onClick={() => removeFromWishlist(product.id)}
                        size="sm"
                        variant="outline"
                        className="rounded-xl glass-card border-border text-muted-foreground hover:text-destructive h-9 px-3"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Wishlist;
