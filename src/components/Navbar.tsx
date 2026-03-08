import { Link, useLocation } from "react-router-dom";
import { Search, ShoppingCart, Heart, User, Menu, X } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/products", label: "Eyeglasses" },
    { to: "/products?category=sunglasses", label: "Sunglasses" },
    { to: "/products?category=computer", label: "Computer Glasses" },
    { to: "/products?category=kids", label: "Kids" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-dark">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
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
          <button className="p-2 rounded-xl text-primary-foreground/70 hover:text-primary-foreground transition-colors">
            <Search className="w-5 h-5" />
          </button>
          <button className="p-2 rounded-xl text-primary-foreground/70 hover:text-primary-foreground transition-colors">
            <Heart className="w-5 h-5" />
          </button>
          <Link to="/cart" className="p-2 rounded-xl text-primary-foreground/70 hover:text-primary-foreground transition-colors relative">
            <ShoppingCart className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full gradient-bg text-[10px] font-bold flex items-center justify-center text-primary-foreground">
              2
            </span>
          </Link>
          <button className="p-2 rounded-xl text-primary-foreground/70 hover:text-primary-foreground transition-colors hidden md:block">
            <User className="w-5 h-5" />
          </button>
          <button
            className="p-2 rounded-xl text-primary-foreground/70 hover:text-primary-foreground transition-colors lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
