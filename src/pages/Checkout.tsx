import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, CreditCard, Check, Package, ChevronRight, Plus } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ScrollReveal, PageTransition } from "@/components/ScrollAnimations";
import { toast } from "sonner";

type Step = "address" | "payment" | "confirm";

interface Address {
  id: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
}

const Checkout = () => {
  const { items, totalPrice, clearCart, totalItems } = useCart();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>("address");
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>("cod");
  const [isPlacing, setIsPlacing] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  // Address form
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([
    {
      id: "1",
      label: "Home",
      line1: "123 MG Road, Sector 15",
      city: "Gurugram",
      state: "Haryana",
      postalCode: "122001",
    },
  ]);
  const [newAddress, setNewAddress] = useState({
    label: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
  });

  const steps: { key: Step; label: string; icon: typeof MapPin }[] = [
    { key: "address", label: "Address", icon: MapPin },
    { key: "payment", label: "Payment", icon: CreditCard },
    { key: "confirm", label: "Confirm", icon: Package },
  ];

  const stepIndex = steps.findIndex((s) => s.key === step);

  const handleAddAddress = () => {
    if (!newAddress.line1 || !newAddress.city || !newAddress.state || !newAddress.postalCode) {
      toast.error("Please fill all required fields");
      return;
    }
    const addr: Address = {
      id: Date.now().toString(),
      label: newAddress.label || "Other",
      line1: newAddress.line1,
      line2: newAddress.line2,
      city: newAddress.city,
      state: newAddress.state,
      postalCode: newAddress.postalCode,
    };
    setAddresses((prev) => [...prev, addr]);
    setSelectedAddress(addr.id);
    setShowAddressForm(false);
    setNewAddress({ label: "", line1: "", line2: "", city: "", state: "", postalCode: "" });
    toast.success("Address added");
  };

  const handlePlaceOrder = async () => {
    setIsPlacing(true);
    // Simulate order placement
    await new Promise((r) => setTimeout(r, 2000));
    setOrderPlaced(true);
    clearCart();
    setIsPlacing(false);
    toast.success("Order placed successfully!");
  };

  if (items.length === 0 && !orderPlaced) {
    navigate("/cart");
    return null;
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <PageTransition>
          <div className="pt-24 pb-20 container mx-auto px-4 flex items-center justify-center min-h-[70vh]">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", duration: 0.8 }}
              className="text-center max-w-md"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-24 h-24 rounded-full gradient-bg flex items-center justify-center mx-auto mb-6 glow"
              >
                <Check className="w-12 h-12 text-primary-foreground" />
              </motion.div>
              <motion.h1
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="font-display text-3xl font-bold text-foreground mb-3"
              >
                Order Confirmed! 🎉
              </motion.h1>
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-muted-foreground mb-8"
              >
                Your eyewear is on its way. You'll receive a confirmation email shortly.
              </motion.p>
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="flex gap-3 justify-center"
              >
                <Link to="/products">
                  <Button className="rounded-xl gradient-bg text-primary-foreground border-0 font-display font-semibold glow h-12 px-6">
                    Continue Shopping
                  </Button>
                </Link>
                <Link to="/">
                  <Button variant="outline" className="rounded-xl glass-card border-border text-foreground h-12 px-6">
                    Go Home
                  </Button>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </PageTransition>
        <Footer />
      </div>
    );
  }

  const selectedAddr = addresses.find((a) => a.id === selectedAddress);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <PageTransition>
        <div className="pt-24 pb-20 container mx-auto px-4">
          {/* Header */}
          <ScrollReveal>
            <Link to="/cart" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
              <ArrowLeft className="w-4 h-4" /> Back to Cart
            </Link>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">Checkout</h1>
          </ScrollReveal>

          {/* Steps indicator */}
          <ScrollReveal delay={0.1}>
            <div className="flex items-center gap-2 mb-10 mt-6">
              {steps.map((s, i) => {
                const Icon = s.icon;
                const isActive = i === stepIndex;
                const isComplete = i < stepIndex;
                return (
                  <div key={s.key} className="flex items-center gap-2">
                    <motion.div
                      animate={{
                        scale: isActive ? 1.1 : 1,
                        backgroundColor: isActive || isComplete ? "hsl(var(--primary))" : "transparent",
                      }}
                      transition={{ type: "spring", stiffness: 300 }}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                        isActive || isComplete
                          ? "gradient-bg text-primary-foreground glow"
                          : "glass-card text-muted-foreground"
                      }`}
                    >
                      {isComplete ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                      <span className="hidden sm:inline">{s.label}</span>
                    </motion.div>
                    {i < steps.length - 1 && (
                      <ChevronRight className="w-4 h-4 text-muted-foreground/40" />
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <AnimatePresence mode="wait">
                {/* STEP 1: Address */}
                {step === "address" && (
                  <motion.div
                    key="address"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 30 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <h2 className="font-display font-semibold text-foreground text-lg mb-4">Select Delivery Address</h2>

                    <div className="space-y-3 mb-4">
                      {addresses.map((addr) => (
                        <motion.button
                          key={addr.id}
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          onClick={() => setSelectedAddress(addr.id)}
                          className={`w-full text-left glass-card rounded-2xl p-5 transition-all duration-300 ${
                            selectedAddress === addr.id
                              ? "ring-2 ring-primary border-primary/30"
                              : "hover:border-primary/20"
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="text-xs font-bold uppercase tracking-wider text-primary">{addr.label}</span>
                              <p className="text-sm text-foreground mt-1">{addr.line1}</p>
                              {addr.line2 && <p className="text-sm text-foreground">{addr.line2}</p>}
                              <p className="text-sm text-muted-foreground">{addr.city}, {addr.state} {addr.postalCode}</p>
                            </div>
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                              selectedAddress === addr.id ? "border-primary bg-primary" : "border-muted-foreground/30"
                            }`}>
                              {selectedAddress === addr.id && <Check className="w-3 h-3 text-primary-foreground" />}
                            </div>
                          </div>
                        </motion.button>
                      ))}
                    </div>

                    {/* Add Address */}
                    <AnimatePresence>
                      {showAddressForm ? (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="glass-card rounded-2xl p-5 space-y-3 overflow-hidden"
                        >
                          <h3 className="font-display font-semibold text-foreground text-sm">New Address</h3>
                          <div className="grid grid-cols-2 gap-3">
                            <input
                              placeholder="Label (Home, Office...)"
                              value={newAddress.label}
                              onChange={(e) => setNewAddress((p) => ({ ...p, label: e.target.value }))}
                              className="col-span-2 px-4 py-3 rounded-xl glass-card text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                            />
                            <input
                              placeholder="Address Line 1 *"
                              value={newAddress.line1}
                              onChange={(e) => setNewAddress((p) => ({ ...p, line1: e.target.value }))}
                              className="col-span-2 px-4 py-3 rounded-xl glass-card text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                            />
                            <input
                              placeholder="Address Line 2"
                              value={newAddress.line2}
                              onChange={(e) => setNewAddress((p) => ({ ...p, line2: e.target.value }))}
                              className="col-span-2 px-4 py-3 rounded-xl glass-card text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                            />
                            <input
                              placeholder="City *"
                              value={newAddress.city}
                              onChange={(e) => setNewAddress((p) => ({ ...p, city: e.target.value }))}
                              className="px-4 py-3 rounded-xl glass-card text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                            />
                            <input
                              placeholder="State *"
                              value={newAddress.state}
                              onChange={(e) => setNewAddress((p) => ({ ...p, state: e.target.value }))}
                              className="px-4 py-3 rounded-xl glass-card text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                            />
                            <input
                              placeholder="Postal Code *"
                              value={newAddress.postalCode}
                              onChange={(e) => setNewAddress((p) => ({ ...p, postalCode: e.target.value }))}
                              className="px-4 py-3 rounded-xl glass-card text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                            />
                          </div>
                          <div className="flex gap-2 pt-2">
                            <Button onClick={handleAddAddress} size="sm" className="rounded-xl gradient-bg text-primary-foreground border-0 font-semibold text-xs">
                              Save Address
                            </Button>
                            <Button onClick={() => setShowAddressForm(false)} size="sm" variant="outline" className="rounded-xl glass-card border-border text-foreground text-xs">
                              Cancel
                            </Button>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.button
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          onClick={() => setShowAddressForm(true)}
                          className="w-full glass-card rounded-2xl p-5 flex items-center gap-3 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Plus className="w-5 h-5" />
                          <span className="text-sm font-medium">Add New Address</span>
                        </motion.button>
                      )}
                    </AnimatePresence>

                    <div className="mt-6">
                      <Button
                        disabled={!selectedAddress}
                        onClick={() => setStep("payment")}
                        className="rounded-xl gradient-bg text-primary-foreground border-0 font-display font-semibold glow h-12 px-8"
                      >
                        Continue to Payment <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 2: Payment */}
                {step === "payment" && (
                  <motion.div
                    key="payment"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 30 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <h2 className="font-display font-semibold text-foreground text-lg mb-4">Payment Method</h2>

                    <div className="space-y-3 mb-6">
                      {[
                        { id: "cod", label: "Cash on Delivery", desc: "Pay when you receive", icon: "💵" },
                        { id: "upi", label: "UPI", desc: "Google Pay, PhonePe, Paytm", icon: "📱" },
                        { id: "card", label: "Credit / Debit Card", desc: "Visa, Mastercard, RuPay", icon: "💳" },
                        { id: "netbanking", label: "Net Banking", desc: "All major banks", icon: "🏦" },
                      ].map((method) => (
                        <motion.button
                          key={method.id}
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          onClick={() => setPaymentMethod(method.id)}
                          className={`w-full text-left glass-card rounded-2xl p-5 transition-all duration-300 ${
                            paymentMethod === method.id
                              ? "ring-2 ring-primary border-primary/30"
                              : "hover:border-primary/20"
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <span className="text-2xl">{method.icon}</span>
                            <div className="flex-1">
                              <p className="text-sm font-semibold text-foreground">{method.label}</p>
                              <p className="text-xs text-muted-foreground">{method.desc}</p>
                            </div>
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                              paymentMethod === method.id ? "border-primary bg-primary" : "border-muted-foreground/30"
                            }`}>
                              {paymentMethod === method.id && <Check className="w-3 h-3 text-primary-foreground" />}
                            </div>
                          </div>
                        </motion.button>
                      ))}
                    </div>

                    <div className="flex gap-3">
                      <Button
                        onClick={() => setStep("address")}
                        variant="outline"
                        className="rounded-xl glass-card border-border text-foreground h-12 px-6"
                      >
                        Back
                      </Button>
                      <Button
                        onClick={() => setStep("confirm")}
                        className="rounded-xl gradient-bg text-primary-foreground border-0 font-display font-semibold glow h-12 px-8"
                      >
                        Review Order <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 3: Confirmation */}
                {step === "confirm" && (
                  <motion.div
                    key="confirm"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 30 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <h2 className="font-display font-semibold text-foreground text-lg mb-4">Review Your Order</h2>

                    {/* Address summary */}
                    {selectedAddr && (
                      <div className="glass-card rounded-2xl p-5 mb-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-primary">Delivering to</span>
                          <button onClick={() => setStep("address")} className="text-xs text-primary hover:underline">Change</button>
                        </div>
                        <p className="text-sm text-foreground">{selectedAddr.line1}</p>
                        <p className="text-sm text-muted-foreground">{selectedAddr.city}, {selectedAddr.state} {selectedAddr.postalCode}</p>
                      </div>
                    )}

                    {/* Payment summary */}
                    <div className="glass-card rounded-2xl p-5 mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-primary">Payment</span>
                        <button onClick={() => setStep("payment")} className="text-xs text-primary hover:underline">Change</button>
                      </div>
                      <p className="text-sm text-foreground capitalize">
                        {paymentMethod === "cod" ? "Cash on Delivery" : paymentMethod === "upi" ? "UPI" : paymentMethod === "card" ? "Credit/Debit Card" : "Net Banking"}
                      </p>
                    </div>

                    {/* Items */}
                    <div className="glass-card rounded-2xl p-5 mb-6">
                      <span className="text-xs font-bold uppercase tracking-wider text-primary mb-3 block">Items ({totalItems})</span>
                      <div className="space-y-3">
                        {items.map((item) => (
                          <div key={item.product.id} className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-muted/30 flex items-center justify-center p-1 shrink-0">
                              <img src={item.product.image} alt={item.product.name} className="w-full h-full object-contain" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">{item.product.name}</p>
                              <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                            </div>
                            <span className="text-sm font-semibold text-foreground">₹{(item.product.price * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Button
                        onClick={() => setStep("payment")}
                        variant="outline"
                        className="rounded-xl glass-card border-border text-foreground h-12 px-6"
                      >
                        Back
                      </Button>
                      <Button
                        onClick={handlePlaceOrder}
                        disabled={isPlacing}
                        className="flex-1 rounded-xl gradient-bg text-primary-foreground border-0 font-display font-semibold glow h-12"
                      >
                        {isPlacing ? (
                          <motion.span
                            animate={{ opacity: [1, 0.5, 1] }}
                            transition={{ repeat: Infinity, duration: 1.2 }}
                          >
                            Placing Order...
                          </motion.span>
                        ) : (
                          `Place Order — ₹${totalPrice.toLocaleString()}`
                        )}
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Order Summary Sidebar */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card rounded-2xl p-6 sticky top-28"
              >
                <h3 className="font-display font-semibold text-foreground text-lg mb-4">Order Summary</h3>
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal ({totalItems} items)</span>
                    <span className="text-foreground font-medium">₹{totalPrice.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="text-accent font-medium">Free</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">You Save</span>
                    <span className="text-accent font-medium">
                      ₹{items.reduce((sum, i) => sum + (i.product.originalPrice - i.product.price) * i.quantity, 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="h-px bg-border" />
                  <div className="flex justify-between">
                    <span className="font-display font-semibold text-foreground">Total</span>
                    <span className="font-display font-bold text-foreground text-lg">₹{totalPrice.toLocaleString()}</span>
                  </div>
                </div>
                <div className="glass-card rounded-xl p-3 text-center mt-4">
                  <p className="text-[10px] text-muted-foreground">🔒 Secure checkout • 🚚 Free shipping • ↩️ Easy returns</p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </PageTransition>
      <Footer />
    </div>
  );
};

export default Checkout;
