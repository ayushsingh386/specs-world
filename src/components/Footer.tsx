import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="footer-gradient mt-20">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
                <span className="font-display font-bold text-primary-foreground text-lg">V</span>
              </div>
              <span className="font-display font-bold text-xl text-primary-foreground">VisionX</span>
            </div>
            <p className="text-primary-foreground/50 text-sm leading-relaxed">
              Premium eyewear for every occasion. See the world in style.
            </p>
          </div>

          <div>
            <h4 className="font-display font-semibold text-primary-foreground mb-4">Shop</h4>
            <ul className="space-y-2">
              <li><Link to="/products" className="text-sm text-primary-foreground/50 hover:text-primary-foreground transition-colors">Eyeglasses</Link></li>
              <li><Link to="/products?category=sunglasses" className="text-sm text-primary-foreground/50 hover:text-primary-foreground transition-colors">Sunglasses</Link></li>
              <li><Link to="/products?category=computer" className="text-sm text-primary-foreground/50 hover:text-primary-foreground transition-colors">Computer Glasses</Link></li>
              <li><Link to="/products?category=kids" className="text-sm text-primary-foreground/50 hover:text-primary-foreground transition-colors">Kids</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-primary-foreground mb-4">Account</h4>
            <ul className="space-y-2">
              <li><Link to="/cart" className="text-sm text-primary-foreground/50 hover:text-primary-foreground transition-colors">Cart</Link></li>
              <li><Link to="/wishlist" className="text-sm text-primary-foreground/50 hover:text-primary-foreground transition-colors">Wishlist</Link></li>
              <li><Link to="/products" className="text-sm text-primary-foreground/50 hover:text-primary-foreground transition-colors">Browse All</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-primary-foreground mb-4">Company</h4>
            <ul className="space-y-2">
              <li><Link to="/about" className="text-sm text-primary-foreground/50 hover:text-primary-foreground transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="text-sm text-primary-foreground/50 hover:text-primary-foreground transition-colors">Contact Us</Link></li>
              <li><Link to="/faq" className="text-sm text-primary-foreground/50 hover:text-primary-foreground transition-colors">FAQ</Link></li>
              <li><Link to="/home-eye-test" className="text-sm text-primary-foreground/50 hover:text-primary-foreground transition-colors">Eye Care</Link></li>
              <li><Link to="/store-locator" className="text-sm text-primary-foreground/50 hover:text-primary-foreground transition-colors">Store Locator</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-primary-foreground/10 text-center">
          <p className="text-primary-foreground/40 text-sm">© 2026 VisionX. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
