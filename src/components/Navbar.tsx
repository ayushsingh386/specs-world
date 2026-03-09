import { Link, useLocation, useNavigate } from "react-router-dom";
import { Search, ShoppingCart, Heart, User, Menu, X, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { prefetchRoute, prefetchAdjacentRoutes } from "@/lib/prefetch";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const { totalItems: cartCount } = useCart();
  const { totalItems: wishlistCount } = useWishlist();
  const { user, signOut } = useAuth();

  // Prefetch adjacent routes on mount
  useEffect(() => {
    prefetchAdjacentRoutes(location.pathname);
  }, [location.pathname]);

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/products", label: "Eyeglasses" },
    { to: "/products?category=sunglasses", label: "Sunglasses" },
    { to: "/products?category=computer", label: "Computer Glasses" },
    { to: "/home-eye-test", label: "Eye Care" },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out");
    navigate("/");
  };

  return (
    <nav className="fixed top-4 left-4 right-4 z-50 navbar-gradient rounded-2xl">
      <div className="container mx-auto px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
            <span className="font-display font-bold text-primary-foreground text-lg">V</span>
          </div>
          <span className="font-display font-bold text-xl text-primary-foreground">VisionX</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onMouseEnter={() => prefetchRoute(link.to)}
              className={`text-sm font-medium transition-colors duration-300 ${
                location.pathname === link.to
                  ? "text-primary-foreground"
                  : "text-primary-foreground/60 hover:text-primary-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="p-2 rounded-xl text-primary-foreground/70 hover:text-primary-foreground transition-colors"
          >
            <Search className="w-5 h-5" />
          </button>

          <Link to="/wishlist" className="p-2 rounded-xl text-primary-foreground/70 hover:text-primary-foreground transition-colors relative">
            <Heart className="w-5 h-5" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full gradient-bg text-[10px] font-bold flex items-center justify-center text-primary-foreground">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link to="/cart" className="p-2 rounded-xl text-primary-foreground/70 hover:text-primary-foreground transition-colors relative">
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full gradient-bg text-[10px] font-bold flex items-center justify-center text-primary-foreground">
                {cartCount}
              </span>
            )}
          </Link>

          {/* User menu */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="p-2 rounded-xl text-primary-foreground/70 hover:text-primary-foreground transition-colors hidden md:block">
                  <div className="w-7 h-7 rounded-full gradient-bg flex items-center justify-center">
                    <span className="text-xs font-bold text-primary-foreground">
                      {(user.user_metadata?.full_name || user.email || "U")[0].toUpperCase()}
                    </span>
                  </div>
                </button>
              </DropdownMenuTrigger>
               <DropdownMenuContent align="end" className="w-48 rounded-2xl">
                <div className="px-2 py-1.5 border-b border-primary-foreground/15">
                   <p className="text-sm font-medium text-primary-foreground truncate">
                     {user.user_metadata?.full_name || "User"}
                   </p>
                   <p className="text-xs text-primary-foreground/60 truncate">{user.email}</p>
                 </div>
                 <DropdownMenuItem onClick={() => navigate("/profile")} className="text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10 focus:bg-primary-foreground/10 focus:text-primary-foreground">
                   <User className="w-4 h-4 mr-2" /> My Account
                 </DropdownMenuItem>
                 <DropdownMenuItem onClick={() => navigate("/wishlist")} className="text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10 focus:bg-primary-foreground/10 focus:text-primary-foreground">
                   <Heart className="w-4 h-4 mr-2" /> Wishlist
                 </DropdownMenuItem>
                 <DropdownMenuItem onClick={() => navigate("/cart")} className="text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10 focus:bg-primary-foreground/10 focus:text-primary-foreground">
                   <ShoppingCart className="w-4 h-4 mr-2" /> Cart
                 </DropdownMenuItem>
                 <DropdownMenuSeparator className="bg-primary-foreground/15" />
                 <DropdownMenuItem onClick={handleSignOut} className="text-destructive/80 hover:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 focus:text-destructive">
                   <LogOut className="w-4 h-4 mr-2" /> Sign Out
                 </DropdownMenuItem>
               </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link
              to="/login"
              className="p-2 rounded-xl text-primary-foreground/70 hover:text-primary-foreground transition-colors hidden md:block"
            >
              <User className="w-5 h-5" />
            </Link>
          )}

          <button
            className="p-2 rounded-xl text-primary-foreground/70 hover:text-primary-foreground transition-colors lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleSearch} className="px-4 pb-3">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search frames, brands..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className="w-full pl-11 pr-4 py-3 rounded-xl glass-card text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Nav */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden"
          >
            <div className="px-4 pb-4 flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="py-2 px-4 rounded-xl text-primary-foreground/80 hover:text-primary-foreground transition-colors text-sm"
                >
                  {link.label}
                </Link>
              ))}
              {user ? (
                <button
                  onClick={() => { handleSignOut(); setMobileOpen(false); }}
                  className="py-2 px-4 rounded-xl text-primary-foreground/80 hover:text-primary-foreground transition-colors text-sm text-left"
                >
                  Sign Out
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-2 px-4 rounded-xl text-primary-foreground/80 hover:text-primary-foreground transition-colors text-sm"
                >
                  Sign In
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
