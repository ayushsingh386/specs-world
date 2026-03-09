import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { format, addDays, isBefore, startOfDay } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye, MapPin, Calendar as CalendarIcon, Clock, CheckCircle2, Shield, Star, Phone, ArrowRight, ArrowLeft, User, Mail, FileText
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import heroImg from "@/assets/home-eye-test.jpg";
import storeVisitImg from "@/assets/service-store-visit.jpg";
import homeTestImg from "@/assets/service-home-test.jpg";
import onlineTestImg from "@/assets/service-online-test.jpg";

const eyeTestTypes = [
  { img: storeVisitImg, title: "Visit Nearest Store", desc: "Walk into any VisionX store for a free comprehensive eye test with advanced equipment and expert opticians.", color: "from-primary/20 to-primary/5", link: "/store-locator" },
  { img: homeTestImg, title: "Schedule At Home", desc: "Book a certified optometrist to visit your home for a thorough eye checkup — absolutely free.", color: "from-accent/20 to-accent/5", link: "/home-eye-test" },
  { img: onlineTestImg, title: "Take Online Test", desc: "Quick 6-question vision assessment with AI risk analysis and free video consultation with a doctor.", color: "from-secondary/20 to-secondary/5", link: "/online-eye-test" },
];

const timeSlots = [
  "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM", "06:00 PM",
];

const features = [
  { icon: Eye, title: "Comprehensive Test", desc: "Full eye checkup with advanced portable equipment" },
  { icon: Shield, title: "Certified Optometrists", desc: "Trained & verified professionals at your doorstep" },
  { icon: Star, title: "Free of Cost", desc: "Absolutely free eye test — no hidden charges" },
  { icon: Clock, title: "45 Min Session", desc: "Thorough consultation in under 45 minutes" },
];

const steps = ["Personal Info", "Address", "Date & Time", "Confirm"];

export default function HomeEyeTest() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    fullName: "", phone: "", email: "",
    addressLine1: "", addressLine2: "", city: "", state: "", postalCode: "",
    date: undefined as Date | undefined,
    timeSlot: "",
    notes: "",
  });

  const set = (key: string, val: string | Date | undefined) => setForm(f => ({ ...f, [key]: val }));

  const canNext = () => {
    if (step === 0) return form.fullName.trim().length >= 2 && form.phone.trim().length >= 10;
    if (step === 1) return form.addressLine1.trim() && form.city.trim() && form.state.trim() && form.postalCode.trim().length >= 5;
    if (step === 2) return form.date && form.timeSlot;
    return true;
  };

  const handleSubmit = async () => {
    if (!user) { toast.error("Please log in to book"); navigate("/login"); return; }
    setSubmitting(true);
    const { error } = await supabase.from("eye_test_bookings" as any).insert({
      user_id: user.id,
      full_name: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || null,
      address_line1: form.addressLine1.trim(),
      address_line2: form.addressLine2.trim() || null,
      city: form.city.trim(),
      state: form.state.trim(),
      postal_code: form.postalCode.trim(),
      booking_date: form.date ? format(form.date, "yyyy-MM-dd") : "",
      time_slot: form.timeSlot,
      notes: form.notes.trim() || null,
    } as any);
    setSubmitting(false);
    if (error) { toast.error("Booking failed. Please try again."); return; }
    setSuccess(true);
  };

  const minDate = addDays(new Date(), 1);
  const maxDate = addDays(new Date(), 30);

  if (success) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-background pt-24 pb-12">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center max-w-md mx-auto px-6">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-primary" />
            </div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-3">Booking Confirmed!</h1>
            <p className="text-muted-foreground mb-2">
              Your home eye test is scheduled for <strong className="text-foreground">{form.date ? format(form.date, "PPP") : ""}</strong> at <strong className="text-foreground">{form.timeSlot}</strong>.
            </p>
            <p className="text-muted-foreground text-sm mb-8">Our optometrist will contact you before the visit.</p>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => navigate("/")} variant="outline">Back to Home</Button>
              <Button onClick={() => navigate("/products")}>Shop Eyewear</Button>
            </div>
          </motion.div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background pt-24">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="container mx-auto px-4 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
              <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">FREE Service</span>
              <h1 className="font-display text-4xl lg:text-5xl font-bold text-foreground leading-tight mb-4">
                Home Eye Test<br /><span className="bg-clip-text text-transparent" style={{ backgroundImage: "var(--gradient-accent)" }}>At Your Doorstep</span>
              </h1>
              <p className="text-muted-foreground text-lg mb-8 max-w-lg">
                Get a comprehensive eye checkup from certified optometrists — right at your home. Absolutely free, no hidden charges.
              </p>
              <div className="grid grid-cols-2 gap-4">
                {features.map((f) => (
                  <div key={f.title} className="flex items-start gap-3 p-3 rounded-xl bg-card border border-border/50">
                    <f.icon className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold text-sm text-foreground">{f.title}</p>
                      <p className="text-xs text-muted-foreground">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="relative">
              <img src={heroImg} alt="Home eye test" className="rounded-2xl shadow-lg w-full object-cover aspect-square" loading="eager" />
              <div className="absolute -bottom-4 -left-4 bg-card border border-border rounded-xl p-4 shadow-lg">
                <p className="font-display font-bold text-2xl text-foreground">5000+</p>
                <p className="text-sm text-muted-foreground">Tests completed</p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Eye Care Services */}
        <section className="container mx-auto px-4 py-16">
          <h2 className="font-display text-2xl lg:text-3xl font-bold text-foreground text-center mb-3">Choose Your Eye Care Experience</h2>
          <p className="text-muted-foreground text-center mb-10 max-w-lg mx-auto">Three convenient ways to get your eyes tested — pick what suits you best</p>
          <div className="grid md:grid-cols-3 gap-6">
            {eyeTestTypes.map((t, i) => (
              <motion.a
                key={t.title}
                href={t.link}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.5 }}
                className="group rounded-2xl overflow-hidden border border-border bg-card shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer block"
              >
                <div className="relative h-52 overflow-hidden">
                  <img src={t.img} alt={t.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                  <div className={`absolute inset-0 bg-gradient-to-t ${t.color} opacity-60`} />
                </div>
                <div className="p-5">
                  <h3 className="font-display font-semibold text-lg text-foreground mb-2 group-hover:text-primary transition-colors">{t.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{t.desc}</p>
                  <span className="inline-flex items-center gap-1 text-sm text-primary font-semibold mt-3 group-hover:gap-2 transition-all">
                    Get Started <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </motion.a>
            ))}
          </div>
        </section>

        {/* Booking Form */}
        <section className="container mx-auto px-4 pb-20">
          <div className="max-w-2xl mx-auto">
            <h2 className="font-display text-2xl font-bold text-foreground text-center mb-8">Book Your Appointment</h2>

            {/* Steps */}
            <div className="flex items-center justify-between mb-10 px-4">
              {steps.map((s, i) => (
                <div key={s} className="flex items-center gap-2">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors",
                    i <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  )}>
                    {i < step ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                  </div>
                  <span className={cn("text-sm hidden sm:block", i <= step ? "text-foreground font-medium" : "text-muted-foreground")}>{s}</span>
                  {i < steps.length - 1 && <div className={cn("w-8 lg:w-16 h-0.5 ml-2", i < step ? "bg-primary" : "bg-border")} />}
                </div>
              ))}
            </div>

            {/* Form Card */}
            <div className="bg-card border border-border rounded-2xl p-6 lg:p-8 shadow-sm">
              <AnimatePresence mode="wait">
                <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>

                  {step === 0 && (
                    <div className="space-y-5">
                      <h3 className="font-display text-lg font-semibold text-foreground flex items-center gap-2"><User className="w-5 h-5 text-primary" /> Personal Details</h3>
                      <div>
                        <Label htmlFor="fullName">Full Name *</Label>
                        <Input id="fullName" value={form.fullName} onChange={e => set("fullName", e.target.value)} placeholder="Enter your full name" className="mt-1.5" />
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone Number *</Label>
                        <Input id="phone" type="tel" value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="10-digit mobile number" className="mt-1.5" maxLength={10} />
                      </div>
                      <div>
                        <Label htmlFor="email">Email (optional)</Label>
                        <Input id="email" type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder="your@email.com" className="mt-1.5" />
                      </div>
                    </div>
                  )}

                  {step === 1 && (
                    <div className="space-y-5">
                      <h3 className="font-display text-lg font-semibold text-foreground flex items-center gap-2"><MapPin className="w-5 h-5 text-primary" /> Your Address</h3>
                      <div>
                        <Label htmlFor="addr1">Address Line 1 *</Label>
                        <Input id="addr1" value={form.addressLine1} onChange={e => set("addressLine1", e.target.value)} placeholder="House/Flat no., Building name" className="mt-1.5" />
                      </div>
                      <div>
                        <Label htmlFor="addr2">Address Line 2</Label>
                        <Input id="addr2" value={form.addressLine2} onChange={e => set("addressLine2", e.target.value)} placeholder="Street, Landmark" className="mt-1.5" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="city">City *</Label>
                          <Input id="city" value={form.city} onChange={e => set("city", e.target.value)} placeholder="City" className="mt-1.5" />
                        </div>
                        <div>
                          <Label htmlFor="state">State *</Label>
                          <Input id="state" value={form.state} onChange={e => set("state", e.target.value)} placeholder="State" className="mt-1.5" />
                        </div>
                      </div>
                      <div className="w-1/2">
                        <Label htmlFor="pin">PIN Code *</Label>
                        <Input id="pin" value={form.postalCode} onChange={e => set("postalCode", e.target.value)} placeholder="6-digit PIN" className="mt-1.5" maxLength={6} />
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-6">
                      <h3 className="font-display text-lg font-semibold text-foreground flex items-center gap-2"><CalendarIcon className="w-5 h-5 text-primary" /> Select Date & Time</h3>
                      <div>
                        <Label>Preferred Date *</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" className={cn("w-full justify-start text-left font-normal mt-1.5", !form.date && "text-muted-foreground")}>
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {form.date ? format(form.date, "PPP") : "Pick a date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={form.date}
                              onSelect={d => set("date", d)}
                              disabled={d => isBefore(d, startOfDay(minDate)) || isBefore(maxDate, d)}
                              initialFocus
                              className={cn("p-3 pointer-events-auto")}
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div>
                        <Label>Preferred Time Slot *</Label>
                        <div className="grid grid-cols-3 gap-3 mt-2">
                          {timeSlots.map(slot => (
                            <button
                              key={slot}
                              onClick={() => set("timeSlot", slot)}
                              className={cn(
                                "p-3 rounded-xl border text-sm font-medium transition-all",
                                form.timeSlot === slot
                                  ? "border-primary bg-primary/10 text-primary"
                                  : "border-border bg-card text-foreground hover:border-primary/50"
                              )}
                            >
                              <Clock className="w-4 h-4 mx-auto mb-1" />
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="notes">Additional Notes</Label>
                        <Textarea id="notes" value={form.notes} onChange={e => set("notes", e.target.value)} placeholder="Any special requirements..." className="mt-1.5" rows={3} />
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-5">
                      <h3 className="font-display text-lg font-semibold text-foreground flex items-center gap-2"><FileText className="w-5 h-5 text-primary" /> Review & Confirm</h3>
                      <div className="bg-muted/50 rounded-xl p-5 space-y-4 text-sm">
                        <div className="flex justify-between"><span className="text-muted-foreground">Name</span><span className="font-medium text-foreground">{form.fullName}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Phone</span><span className="font-medium text-foreground">{form.phone}</span></div>
                        {form.email && <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span className="font-medium text-foreground">{form.email}</span></div>}
                        <hr className="border-border" />
                        <div className="flex justify-between"><span className="text-muted-foreground">Address</span><span className="font-medium text-foreground text-right max-w-[60%]">{form.addressLine1}{form.addressLine2 ? `, ${form.addressLine2}` : ""}, {form.city}, {form.state} - {form.postalCode}</span></div>
                        <hr className="border-border" />
                        <div className="flex justify-between"><span className="text-muted-foreground">Date</span><span className="font-medium text-foreground">{form.date ? format(form.date, "PPP") : ""}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Time</span><span className="font-medium text-foreground">{form.timeSlot}</span></div>
                        {form.notes && <><hr className="border-border" /><div className="flex justify-between"><span className="text-muted-foreground">Notes</span><span className="font-medium text-foreground text-right max-w-[60%]">{form.notes}</span></div></>}
                      </div>
                      <p className="text-xs text-muted-foreground text-center">By confirming, you agree to our terms. Our optometrist will call you before the visit.</p>
                    </div>
                  )}

                </motion.div>
              </AnimatePresence>

              {/* Navigation */}
              <div className="flex justify-between mt-8">
                <Button variant="outline" onClick={() => setStep(s => s - 1)} disabled={step === 0}>
                  <ArrowLeft className="w-4 h-4 mr-1" /> Back
                </Button>
                {step < 3 ? (
                  <Button onClick={() => setStep(s => s + 1)} disabled={!canNext()}>
                    Next <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                ) : (
                  <Button onClick={handleSubmit} disabled={submitting}>
                    {submitting ? "Booking..." : "Confirm Booking"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
