import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="glass-dark mt-20">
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

          {[
            { title: "Shop", links: ["Eyeglasses", "Sunglasses", "Computer Glasses", "Kids"] },
            { title: "Support", links: ["Contact Us", "FAQs", "Shipping", "Returns"] },
            { title: "Company", links: ["About", "Careers", "Press", "Blog"] },
          ].map((col) => (
            <div key={col.title}>
              <h4 className="font-display font-semibold text-primary-foreground mb-4">{col.title}</h4>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link}>
                    <Link to="#" className="text-sm text-primary-foreground/50 hover:text-primary-foreground transition-colors">
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-primary-foreground/10 text-center">
          <p className="text-primary-foreground/40 text-sm">© 2026 VisionX. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
