import { Link } from "react-router-dom";

const footerLinks = {
  shop: [
    { to: "/products", label: "Eyeglasses" },
    { to: "/products?category=sunglasses", label: "Sunglasses" },
    { to: "/products?category=computer", label: "Computer Glasses" },
    { to: "/products?category=kids", label: "Kids" },
  ],
  account: [
    { to: "/cart", label: "Cart" },
    { to: "/wishlist", label: "Wishlist" },
    { to: "/products", label: "Browse All" },
  ],
  company: [
    { to: "/about", label: "About Us" },
    { to: "/contact", label: "Contact Us" },
    { to: "/faq", label: "FAQ" },
    { to: "/home-eye-test", label: "Eye Care" },
    { to: "/store-locator", label: "Store Locator" },
  ],
};

const FooterLink = ({ to, label }: { to: string; label: string }) => (
  <li>
    <Link
      to={to}
      className="text-sm text-primary-foreground/50 hover:text-primary-foreground px-2 py-1 -mx-2 rounded-lg hover:bg-primary-foreground/5 hover:backdrop-blur-sm transition-all duration-300"
    >
      {label}
    </Link>
  </li>
);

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
            <p className="text-primary-foreground/50 text-sm leading-relaxed mb-6">
              Premium eyewear for every occasion. See the world in style.
            </p>
            {/* Social icons */}
            <div className="flex items-center gap-2">
              {["𝕏", "f", "in", "▶"].map((icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-primary-foreground/50 text-sm font-bold glass-badge hover:text-primary-foreground hover:border-primary-foreground/20 transition-all duration-300"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-display font-semibold text-primary-foreground mb-4">Shop</h4>
            <ul className="space-y-1">
              {footerLinks.shop.map((link) => (
                <FooterLink key={link.to} {...link} />
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-primary-foreground mb-4">Account</h4>
            <ul className="space-y-1">
              {footerLinks.account.map((link) => (
                <FooterLink key={link.to} {...link} />
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-primary-foreground mb-4">Company</h4>
            <ul className="space-y-1">
              {footerLinks.company.map((link) => (
                <FooterLink key={link.to} {...link} />
              ))}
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
