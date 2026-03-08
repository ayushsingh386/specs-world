import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Clock, Phone, Navigation, Search, Star, ChevronRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const stores = [
  {
    id: 1,
    name: "VisionX – Connaught Place",
    address: "Block A-12, Inner Circle, Connaught Place, New Delhi 110001",
    phone: "+91 98765 43210",
    hours: "10:00 AM – 9:00 PM",
    rating: 4.8,
    reviews: 342,
    distance: "1.2 km",
    services: ["Eye Test", "Frame Fitting", "Lens Replacement"],
    mapEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3501.8!2d77.2195!3d28.6315!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjjCsDM3JzUzLjQiTiA3N8KwMTMnMTAuMiJF!5e0!3m2!1sen!2sin!4v1",
  },
  {
    id: 2,
    name: "VisionX – Indiranagar",
    address: "100 Feet Road, Indiranagar, Bengaluru 560038",
    phone: "+91 98765 43211",
    hours: "10:00 AM – 8:30 PM",
    rating: 4.7,
    reviews: 218,
    distance: "3.5 km",
    services: ["Eye Test", "Contact Lens Trial", "Kids Section"],
    mapEmbed: "",
  },
  {
    id: 3,
    name: "VisionX – Bandra West",
    address: "Linking Road, Bandra West, Mumbai 400050",
    phone: "+91 98765 43212",
    hours: "11:00 AM – 9:00 PM",
    rating: 4.9,
    reviews: 456,
    distance: "5.8 km",
    services: ["Eye Test", "Premium Brands", "Sunglasses Studio"],
    mapEmbed: "",
  },
  {
    id: 4,
    name: "VisionX – T. Nagar",
    address: "Usman Road, T. Nagar, Chennai 600017",
    phone: "+91 98765 43213",
    hours: "10:00 AM – 8:00 PM",
    rating: 4.6,
    reviews: 189,
    distance: "8.2 km",
    services: ["Eye Test", "Frame Fitting", "Progressive Lenses"],
    mapEmbed: "",
  },
  {
    id: 5,
    name: "VisionX – Salt Lake",
    address: "Sector V, Salt Lake City, Kolkata 700091",
    phone: "+91 98765 43214",
    hours: "10:30 AM – 8:30 PM",
    rating: 4.5,
    reviews: 134,
    distance: "12.1 km",
    services: ["Eye Test", "Computer Glasses", "Kids Section"],
    mapEmbed: "",
  },
  {
    id: 6,
    name: "VisionX – Jubilee Hills",
    address: "Road No. 36, Jubilee Hills, Hyderabad 500033",
    phone: "+91 98765 43215",
    hours: "10:00 AM – 9:00 PM",
    rating: 4.8,
    reviews: 267,
    distance: "15.4 km",
    services: ["Eye Test", "Premium Brands", "Virtual Try-On"],
    mapEmbed: "",
  },
];

export default function StoreLocator() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStore, setSelectedStore] = useState(stores[0]);

  const filtered = stores.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-24 pb-20">
        {/* Hero */}
        <section className="container mx-auto px-4 mb-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
              <MapPin className="w-4 h-4 inline mr-1" /> Find a Store
            </span>
            <h1 className="font-display text-3xl lg:text-5xl font-bold text-foreground mb-3">
              Visit Your Nearest <span className="gradient-text">VisionX Store</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-lg mx-auto">
              Walk in for a free eye test, try frames in-person, and get expert advice from our opticians.
            </p>
          </motion.div>
        </section>

        {/* Search + List + Map */}
        <section className="container mx-auto px-4">
          <div className="grid lg:grid-cols-5 gap-6">
            {/* Store List */}
            <div className="lg:col-span-2 space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by city, area, or store name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              <p className="text-sm text-muted-foreground">{filtered.length} stores found</p>

              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {filtered.map((store, i) => (
                  <motion.button
                    key={store.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => setSelectedStore(store)}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
                      selectedStore.id === store.id
                        ? "border-primary bg-primary/5 shadow-md"
                        : "border-border bg-card hover:border-primary/40"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-display font-semibold text-foreground text-sm">{store.name}</h3>
                      <span className="text-xs text-primary font-semibold whitespace-nowrap ml-2">{store.distance}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{store.address}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500" /> {store.rating}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {store.hours}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {store.services.map((s) => (
                        <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{s}</span>
                      ))}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Map + Selected Store Details */}
            <div className="lg:col-span-3 space-y-4">
              {/* Map placeholder */}
              <div className="rounded-2xl overflow-hidden border border-border bg-muted h-80 relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                      <MapPin className="w-7 h-7 text-primary" />
                    </div>
                    <p className="font-display font-semibold text-foreground mb-1">Store Map</p>
                    <p className="text-sm text-muted-foreground max-w-xs">
                      Interactive map would integrate with Google Maps API. Currently showing store details below.
                    </p>
                  </div>
                </div>
                {/* Decorative pins */}
                <div className="absolute top-[20%] left-[30%] w-3 h-3 rounded-full bg-primary animate-pulse" />
                <div className="absolute top-[40%] left-[60%] w-3 h-3 rounded-full bg-secondary animate-pulse" />
                <div className="absolute top-[60%] left-[45%] w-3 h-3 rounded-full bg-accent animate-pulse" />
                <div className="absolute top-[30%] left-[75%] w-3 h-3 rounded-full bg-primary animate-pulse" />
                <div className="absolute top-[70%] left-[25%] w-3 h-3 rounded-full bg-secondary animate-pulse" />
              </div>

              {/* Selected Store Detail */}
              <motion.div
                key={selectedStore.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-primary/20 bg-card p-6"
              >
                <h2 className="font-display text-xl font-bold text-foreground mb-1">{selectedStore.name}</h2>
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span className="font-semibold text-foreground">{selectedStore.rating}</span>
                    <span className="text-muted-foreground">({selectedStore.reviews} reviews)</span>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
                    {selectedStore.distance} away
                  </span>
                </div>

                <div className="space-y-3 mb-5">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                    <p className="text-sm text-muted-foreground">{selectedStore.address}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-primary shrink-0" />
                    <p className="text-sm text-muted-foreground">{selectedStore.phone}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-primary shrink-0" />
                    <p className="text-sm text-muted-foreground">{selectedStore.hours}</p>
                  </div>
                </div>

                <div className="mb-5">
                  <p className="text-sm font-semibold text-foreground mb-2">Available Services</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedStore.services.map((s) => (
                      <span key={s} className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary font-medium">{s}</span>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button className="gradient-bg text-primary-foreground border-0 gap-2">
                    <Navigation className="w-4 h-4" /> Get Directions
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <Phone className="w-4 h-4" /> Call Store
                  </Button>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
