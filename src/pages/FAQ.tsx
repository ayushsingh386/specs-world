import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ScrollReveal, PageTransition } from "@/components/ScrollAnimations";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  { q: "How do I know my frame size?", a: "Every product page includes frame dimensions (lens width, bridge width, temple length). You can also use our Virtual Try-On feature to see how frames look on your face." },
  { q: "Can I order prescription lenses?", a: "Yes! During checkout, select your preferred lens option (Anti-Glare, Blue Light Block, etc.) and upload your prescription from your Profile > Prescriptions section." },
  { q: "What is your return policy?", a: "We offer a 30-day hassle-free return policy. If you're not satisfied, simply initiate a return from your order history and we'll pick up the product from your doorstep." },
  { q: "How long does delivery take?", a: "Standard delivery takes 5-7 business days. Express delivery (available in select cities) takes 2-3 business days. You can track your order in real-time from the Orders section." },
  { q: "Do you offer home eye tests?", a: "Yes! Book a certified optometrist to visit your home through our Eye Care section. Available in 50+ cities across India." },
  { q: "Is Cash on Delivery available?", a: "Yes, COD is available on all orders. We also accept UPI, credit/debit cards, and net banking." },
  { q: "How does the Virtual Try-On work?", a: "Our AI-powered Virtual Try-On uses your device camera to overlay frames on your face in real-time. It also analyzes your face shape to recommend the best frame styles." },
  { q: "What warranty do you provide?", a: "All frames come with a 1-year warranty covering manufacturing defects. Lens coatings are covered for 6 months." },
  { q: "Can I track my order?", a: "Absolutely! Go to Profile > Orders to see real-time tracking updates including shipping status, tracking number, and estimated delivery date." },
  { q: "How do I contact customer support?", a: "Call us toll-free at 1800-123-4567 (Mon-Sat, 9AM-8PM), email support@visionx.com, or use our Contact Us page." },
];

const FAQ = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <PageTransition>
      <div className="pt-24 pb-20 container mx-auto px-4">
        <ScrollReveal>
          <div className="text-center mb-12">
            <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-primary/10 text-primary mb-4">
              Help Center
            </span>
            <h1 className="font-display text-4xl font-bold text-foreground mb-3">Frequently Asked Questions</h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Find answers to common questions about our products and services.
            </p>
          </div>
        </ScrollReveal>

        <div className="max-w-2xl mx-auto">
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((faq, i) => (
              <ScrollReveal key={i} delay={i * 0.05}>
                <AccordionItem value={`item-${i}`} className="glass-card rounded-2xl border-none px-5">
                  <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline py-4">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground pb-4">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              </ScrollReveal>
            ))}
          </Accordion>
        </div>
      </div>
    </PageTransition>
    <Footer />
  </div>
);

export default FAQ;
