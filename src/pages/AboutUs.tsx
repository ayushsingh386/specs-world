import { motion } from "framer-motion";
import { Eye, Award, Heart, Shield, Truck, Headphones } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ScrollReveal, PageTransition } from "@/components/ScrollAnimations";

const values = [
  { icon: <Eye className="w-6 h-6" />, title: "Crystal Clear Vision", desc: "Premium lenses crafted with cutting-edge optical technology for perfect clarity." },
  { icon: <Award className="w-6 h-6" />, title: "Quality Craftsmanship", desc: "Every frame is handcrafted with precision, using materials that last." },
  { icon: <Heart className="w-6 h-6" />, title: "Customer First", desc: "Your satisfaction drives everything we do. 30-day hassle-free returns." },
  { icon: <Shield className="w-6 h-6" />, title: "1 Year Warranty", desc: "All our eyewear comes with a comprehensive 1-year warranty." },
  { icon: <Truck className="w-6 h-6" />, title: "Free Shipping", desc: "Enjoy free delivery across India on all orders above ₹999." },
  { icon: <Headphones className="w-6 h-6" />, title: "Expert Support", desc: "Our certified optometrists are available 7 days a week." },
];

const AboutUs = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <PageTransition>
      <div className="pt-24 pb-20">
        {/* Hero */}
        <section className="container mx-auto px-4 text-center mb-16">
          <ScrollReveal>
            <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-primary/10 text-primary mb-4">
              About VisionX
            </span>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
              See the World <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-accent">Differently</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Founded with a passion for perfect vision, VisionX brings you premium eyewear 
              that combines style, comfort, and cutting-edge lens technology — at prices that make sense.
            </p>
          </ScrollReveal>
        </section>

        {/* Stats */}
        <section className="container mx-auto px-4 mb-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { value: "50K+", label: "Happy Customers" },
              { value: "500+", label: "Frame Styles" },
              { value: "100+", label: "Cities Served" },
              { value: "4.8★", label: "Avg Rating" },
            ].map((s, i) => (
              <ScrollReveal key={s.label} delay={i * 0.1}>
                <div className="glass-card rounded-2xl p-6 text-center">
                  <p className="font-display text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">{s.value}</p>
                  <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* Values */}
        <section className="container mx-auto px-4 mb-16">
          <ScrollReveal>
            <h2 className="font-display text-2xl font-bold text-foreground text-center mb-10">Why Choose VisionX?</h2>
          </ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {values.map((v, i) => (
              <ScrollReveal key={v.title} delay={i * 0.1}>
                <motion.div
                  whileHover={{ y: -4 }}
                  className="glass-card rounded-2xl p-6"
                >
                  <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center text-primary-foreground mb-4">
                    {v.icon}
                  </div>
                  <h3 className="font-display font-semibold text-foreground mb-2">{v.title}</h3>
                  <p className="text-sm text-muted-foreground">{v.desc}</p>
                </motion.div>
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* Story */}
        <section className="container mx-auto px-4">
          <ScrollReveal>
            <div className="glass-card rounded-3xl p-8 md:p-12 max-w-3xl mx-auto text-center">
              <h2 className="font-display text-2xl font-bold text-foreground mb-4">Our Story</h2>
              <p className="text-muted-foreground leading-relaxed">
                VisionX was born from a simple idea — everyone deserves stylish, high-quality eyewear 
                without breaking the bank. We partner directly with master craftsmen and use premium 
                materials to create frames that look amazing, feel comfortable, and last for years. 
                Our in-house optometrists ensure every lens meets the highest optical standards, 
                so you can see clearly and look your best.
              </p>
            </div>
          </ScrollReveal>
        </section>
      </div>
    </PageTransition>
    <Footer />
  </div>
);

export default AboutUs;
