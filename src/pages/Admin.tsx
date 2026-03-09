import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Package, Calendar, BarChart3, Users, ShoppingBag, Eye, Truck, 
  Search, ChevronDown, Check, X, Edit2, ExternalLink, RefreshCw,
  Plus, Upload, Trash2, Image as ImageIcon
} from "lucide-react";
import { useAdmin } from "@/hooks/useAdmin";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import AdminProductGallery from "@/components/AdminProductGallery";

type Tab = "dashboard" | "orders" | "bookings" | "products" | "customers";

const statusOptions = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
const bookingStatusOptions = ["confirmed", "completed", "cancelled", "rescheduled"];

const Admin = () => {
  const { isAdmin, loading } = useAdmin();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("dashboard");

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 pb-20 container mx-auto px-4 text-center">
          <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-6">
            <X className="w-10 h-10 text-destructive" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground mb-2">Access Denied</h1>
          <p className="text-muted-foreground mb-6">You don't have admin privileges.</p>
          <Button onClick={() => navigate("/")} className="rounded-xl gradient-bg text-primary-foreground border-0">
            Go Home
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "dashboard", label: "Dashboard", icon: <BarChart3 className="w-4 h-4" /> },
    { key: "orders", label: "Orders", icon: <Package className="w-4 h-4" /> },
    { key: "bookings", label: "Eye Test Bookings", icon: <Calendar className="w-4 h-4" /> },
    { key: "products", label: "Products", icon: <ShoppingBag className="w-4 h-4" /> },
    { key: "customers", label: "Customers", icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24">
        <div className="bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 border-b border-border/50">
          <div className="container mx-auto px-4 py-6">
            <h1 className="font-display text-2xl font-bold text-foreground">Admin Panel</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your VisionX store</p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-6">
          {/* Tab navigation */}
          <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  tab === t.key
                    ? "gradient-bg text-primary-foreground shadow-lg"
                    : "bg-card text-muted-foreground hover:text-foreground border border-border"
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>

          {tab === "dashboard" && <DashboardTab />}
          {tab === "orders" && <OrdersTab />}
          {tab === "bookings" && <BookingsTab />}
          {tab === "products" && <ProductsTab />}
          {tab === "customers" && <CustomersTab />}
        </div>
      </div>
      <Footer />
    </div>
  );
};

/* ── Dashboard ── */
const DashboardTab = () => {
  const [stats, setStats] = useState({ orders: 0, revenue: 0, bookings: 0, products: 0, customers: 0 });

  useEffect(() => {
    Promise.all([
      supabase.from("orders").select("id, total", { count: "exact" }),
      supabase.from("eye_test_bookings").select("id", { count: "exact" }),
      supabase.from("products").select("id", { count: "exact" }),
      supabase.from("profiles").select("id", { count: "exact" }),
    ]).then(([ordersRes, bookingsRes, productsRes, customersRes]) => {
      const revenue = (ordersRes.data || []).reduce((sum, o) => sum + Number(o.total), 0);
      setStats({
        orders: ordersRes.count || 0,
        revenue,
        bookings: bookingsRes.count || 0,
        products: productsRes.count || 0,
        customers: customersRes.count || 0,
      });
    });
  }, []);

  const cards = [
    { label: "Total Orders", value: stats.orders, icon: <Package className="w-6 h-6" />, color: "from-primary to-primary/60" },
    { label: "Revenue", value: `₹${stats.revenue.toLocaleString()}`, icon: <BarChart3 className="w-6 h-6" />, color: "from-emerald-500 to-emerald-400" },
    { label: "Eye Test Bookings", value: stats.bookings, icon: <Eye className="w-6 h-6" />, color: "from-secondary to-secondary/60" },
    { label: "Products", value: stats.products, icon: <ShoppingBag className="w-6 h-6" />, color: "from-amber-500 to-amber-400" },
    { label: "Customers", value: stats.customers, icon: <Users className="w-6 h-6" />, color: "from-accent to-accent/60" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {cards.map((c) => (
        <motion.div
          key={c.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-5"
        >
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center text-white mb-3`}>
            {c.icon}
          </div>
          <p className="text-2xl font-display font-bold text-foreground">{c.value}</p>
          <p className="text-xs text-muted-foreground mt-1">{c.label}</p>
        </motion.div>
      ))}
    </div>
  );
};

/* ── Orders Management ── */
const OrdersTab = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>({});

  const fetchOrders = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("orders")
      .select("*, order_items(*, products(name, brand)), profiles(full_name, phone)")
      .order("created_at", { ascending: false })
      .limit(100);
    setOrders(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleUpdate = async (id: string) => {
    const updates: any = { status: editData.status, updated_at: new Date().toISOString() };
    if (editData.tracking_number) updates.tracking_number = editData.tracking_number;
    if (editData.tracking_url) updates.tracking_url = editData.tracking_url;
    if (editData.estimated_delivery) updates.estimated_delivery = editData.estimated_delivery;
    if (editData.status === "shipped") updates.shipped_at = new Date().toISOString();
    if (editData.status === "delivered") updates.delivered_at = new Date().toISOString();

    const { error } = await supabase.from("orders").update(updates).eq("id", id);
    if (error) { toast.error("Update failed"); return; }
    toast.success("Order updated");
    setEditingId(null);
    fetchOrders();
  };

  const statusColor: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800",
    confirmed: "bg-blue-100 text-blue-800",
    processing: "bg-purple-100 text-purple-800",
    shipped: "bg-indigo-100 text-indigo-800",
    delivered: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-red-100 text-red-800",
  };

  const filtered = orders.filter((o) =>
    !search || o.id.includes(search) || o.profiles?.full_name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="text-center py-10 text-muted-foreground">Loading orders...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            placeholder="Search by order ID or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <Button variant="outline" size="sm" onClick={fetchOrders} className="rounded-xl">
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      {filtered.map((order) => (
        <motion.div key={order.id} layout className="glass-card rounded-2xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <p className="text-xs text-muted-foreground font-mono">#{order.id.slice(0, 8)}</p>
              <p className="text-sm font-medium text-foreground">{order.profiles?.full_name || "Guest"}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${statusColor[order.status] || "bg-muted text-muted-foreground"}`}>
                {order.status}
              </span>
              <span className="font-display font-bold text-foreground">₹{Number(order.total).toLocaleString()}</span>
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg text-xs"
                onClick={() => {
                  setEditingId(editingId === order.id ? null : order.id);
                  setEditData({
                    status: order.status,
                    tracking_number: order.tracking_number || "",
                    tracking_url: order.tracking_url || "",
                    estimated_delivery: order.estimated_delivery || "",
                  });
                }}
              >
                <Edit2 className="w-3 h-3 mr-1" /> Manage
              </Button>
            </div>
          </div>

          {/* Items summary */}
          <div className="text-xs text-muted-foreground mb-2">
            {order.order_items?.map((item: any) => (
              <span key={item.id} className="mr-3">{item.products?.name} (×{item.quantity})</span>
            ))}
          </div>

          {/* Edit panel */}
          {editingId === order.id && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              className="mt-4 pt-4 border-t border-border/50 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Status</label>
                  <select
                    value={editData.status}
                    onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Tracking Number</label>
                  <input
                    value={editData.tracking_number}
                    onChange={(e) => setEditData({ ...editData, tracking_number: e.target.value })}
                    placeholder="e.g. AWB12345"
                    className="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Tracking URL</label>
                  <input
                    value={editData.tracking_url}
                    onChange={(e) => setEditData({ ...editData, tracking_url: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1">Est. Delivery</label>
                  <input
                    type="date"
                    value={editData.estimated_delivery}
                    onChange={(e) => setEditData({ ...editData, estimated_delivery: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" className="rounded-lg gradient-bg text-primary-foreground border-0" onClick={() => handleUpdate(order.id)}>
                  <Check className="w-3 h-3 mr-1" /> Save Changes
                </Button>
                <Button size="sm" variant="outline" className="rounded-lg" onClick={() => setEditingId(null)}>
                  Cancel
                </Button>
              </div>
            </motion.div>
          )}
        </motion.div>
      ))}

      {filtered.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Package className="w-12 h-12 mx-auto mb-4 opacity-40" />
          <p className="font-display font-semibold">No orders found</p>
        </div>
      )}
    </div>
  );
};

/* ── Bookings Management ── */
const BookingsTab = () => {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState("");

  const fetchBookings = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("eye_test_bookings")
      .select("*")
      .order("booking_date", { ascending: false })
      .limit(100);
    setBookings(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleUpdate = async (id: string) => {
    const { error } = await supabase.from("eye_test_bookings").update({ status: editStatus, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) { toast.error("Update failed"); return; }
    toast.success("Booking updated");
    setEditingId(null);
    fetchBookings();
  };

  const statusColor: Record<string, string> = {
    confirmed: "bg-blue-100 text-blue-800",
    completed: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-red-100 text-red-800",
    rescheduled: "bg-amber-100 text-amber-800",
  };

  if (loading) return <div className="text-center py-10 text-muted-foreground">Loading bookings...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{bookings.length} bookings</p>
        <Button variant="outline" size="sm" onClick={fetchBookings} className="rounded-xl">
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      {bookings.map((b) => (
        <div key={b.id} className="glass-card rounded-2xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="font-display font-semibold text-foreground">{b.full_name}</p>
              <p className="text-xs text-muted-foreground">{b.phone} · {b.email}</p>
              <p className="text-sm text-foreground mt-1">
                📅 {new Date(b.booking_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} at {b.time_slot}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                📍 {b.address_line1}, {b.city}, {b.state} – {b.postal_code}
              </p>
              {b.notes && <p className="text-xs text-muted-foreground mt-1">📝 {b.notes}</p>}
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${statusColor[b.status] || "bg-muted text-muted-foreground"}`}>
                {b.status}
              </span>
              {editingId === b.id ? (
                <div className="flex items-center gap-2">
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="px-2 py-1.5 rounded-lg border border-border bg-card text-foreground text-xs focus:outline-none"
                  >
                    {bookingStatusOptions.map((s) => (
                      <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                  <Button size="sm" className="rounded-lg h-7 text-xs gradient-bg text-primary-foreground border-0" onClick={() => handleUpdate(b.id)}>
                    <Check className="w-3 h-3" />
                  </Button>
                  <Button size="sm" variant="outline" className="rounded-lg h-7 text-xs" onClick={() => setEditingId(null)}>
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-lg text-xs"
                  onClick={() => { setEditingId(b.id); setEditStatus(b.status); }}
                >
                  <Edit2 className="w-3 h-3 mr-1" /> Update
                </Button>
              )}
            </div>
          </div>
        </div>
      ))}

      {bookings.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Calendar className="w-12 h-12 mx-auto mb-4 opacity-40" />
          <p className="font-display font-semibold">No bookings yet</p>
        </div>
      )}
    </div>
  );
};

/* ── Products Management ── */
const categoryOptions = ["computer", "sunglasses", "reading", "kids"];
const genderOpts = ["men", "women", "unisex"];
const shapeOpts = ["rectangular", "round", "cat-eye", "aviator", "wayfarer", "oval"];

const emptyForm = {
  name: "", brand: "", price: "", original_price: "", category: "computer",
  gender: "unisex", frame_shape: "rectangular", description: "",
  colors: "", lens_options: "", best_seller: false, is_new: false,
};

const ProductsTab = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchProducts = () => {
    setLoading(true);
    supabase.from("products").select("*").order("created_at", { ascending: false }).then(({ data }) => {
      setProducts(data || []);
      setLoading(false);
    });
  };

  useEffect(() => { fetchProducts(); }, []);

  const resetForm = () => {
    setForm({ ...emptyForm });
    setImageFile(null);
    setImagePreview(null);
    setEditingId(null);
    setShowForm(false);
  };

  const startEdit = (p: any) => {
    setEditingId(p.id);
    setForm({
      name: p.name || "",
      brand: p.brand || "",
      price: String(p.price || ""),
      original_price: p.original_price ? String(p.original_price) : "",
      category: p.category || "computer",
      gender: p.gender || "unisex",
      frame_shape: p.frame_shape || "rectangular",
      description: p.description || "",
      colors: (p.colors || []).join(", "),
      lens_options: (p.lens_options || []).join(", "),
      best_seller: p.best_seller || false,
      is_new: p.is_new || false,
    });
    setImageFile(null);
    setImagePreview(p.image_url || null);
    setShowForm(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile) return null;
    const ext = imageFile.name.split(".").pop();
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error: uploadErr } = await supabase.storage
      .from("product-images")
      .upload(path, imageFile, { cacheControl: "3600", upsert: false });
    if (uploadErr) {
      toast.error("Image upload failed: " + uploadErr.message);
      return "ERROR";
    }
    const { data: urlData } = supabase.storage.from("product-images").getPublicUrl(path);
    return urlData.publicUrl;
  };

  const buildPayload = (imageUrl: string | null) => ({
    name: form.name,
    brand: form.brand,
    price: Number(form.price),
    original_price: form.original_price ? Number(form.original_price) : null,
    category: form.category,
    gender: form.gender,
    frame_shape: form.frame_shape,
    description: form.description || null,
    colors: form.colors ? form.colors.split(",").map((c) => c.trim()) : [],
    lens_options: form.lens_options ? form.lens_options.split(",").map((l) => l.trim()) : [],
    best_seller: form.best_seller,
    is_new: form.is_new,
    ...(imageUrl ? { image_url: imageUrl } : {}),
  });

  const handleSubmit = async () => {
    if (!form.name || !form.brand || !form.price) {
      toast.error("Name, brand & price are required");
      return;
    }
    setSubmitting(true);

    const imageUrl = await uploadImage();
    if (imageUrl === "ERROR") { setSubmitting(false); return; }

    if (editingId) {
      // Update existing
      const { error } = await supabase.from("products").update(buildPayload(imageUrl)).eq("id", editingId);
      if (error) { toast.error("Update failed: " + error.message); }
      else { toast.success("Product updated!"); resetForm(); fetchProducts(); }
    } else {
      // Insert new — image_url required for new if uploaded, else null
      const payload = { ...buildPayload(imageUrl), image_url: imageUrl };
      const { error } = await supabase.from("products").insert(payload);
      if (error) { toast.error("Failed to add product: " + error.message); }
      else { toast.success("Product added!"); resetForm(); fetchProducts(); }
    }
    setSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) { toast.error("Delete failed"); return; }
    toast.success("Product deleted");
    if (editingId === id) resetForm();
    fetchProducts();
  };

  const inputCls = "w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30";
  const labelCls = "text-xs font-medium text-muted-foreground block mb-1";

  if (loading) return <div className="text-center py-10 text-muted-foreground">Loading products...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{products.length} products</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchProducts} className="rounded-xl">
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button size="sm" className="rounded-xl gradient-bg text-primary-foreground border-0" onClick={() => { resetForm(); setShowForm(true); }}>
            <Plus className="w-4 h-4 mr-1" /> Add Product
          </Button>
        </div>
      </div>

      {/* ── Add / Edit Product Form ── */}
      {showForm && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          className="glass-card rounded-2xl p-6 space-y-4"
        >
          <h3 className="font-display font-bold text-foreground text-lg">
            {editingId ? "Edit Product" : "New Product"}
          </h3>

          {/* Image upload */}
          <div>
            <label className={labelCls}>Product Image</label>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
            <div
              onClick={() => fileRef.current?.click()}
              className="w-full h-40 rounded-xl border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center cursor-pointer transition-colors bg-muted/20 overflow-hidden"
            >
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="w-full h-full object-contain" />
              ) : (
                <>
                  <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">Click to upload image</p>
                  <p className="text-xs text-muted-foreground/60">JPG, PNG, WebP</p>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Name *</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Urban Edge Rectangle" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Brand *</label>
              <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="e.g. VisionX" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Price (₹) *</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="1499" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Original Price (₹)</label>
              <input type="number" value={form.original_price} onChange={(e) => setForm({ ...form, original_price: e.target.value })} placeholder="2999" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>
                {categoryOptions.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Gender</label>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className={inputCls}>
                {genderOpts.map((g) => <option key={g} value={g}>{g.charAt(0).toUpperCase() + g.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Frame Shape</label>
              <select value={form.frame_shape} onChange={(e) => setForm({ ...form, frame_shape: e.target.value })} className={inputCls}>
                {shapeOpts.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Colors (comma-separated)</label>
              <input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} placeholder="#1a1a2e, #4a3f35" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Lens Options (comma-separated)</label>
              <input value={form.lens_options} onChange={(e) => setForm({ ...form, lens_options: e.target.value })} placeholder="Anti-Glare, Blue Light" className={inputCls} />
            </div>
          </div>

          <div>
            <label className={labelCls}>Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Brief description..." className={inputCls} />
          </div>

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.best_seller} onChange={(e) => setForm({ ...form, best_seller: e.target.checked })} className="rounded border-border" />
              <span className="text-sm text-foreground">Best Seller</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_new} onChange={(e) => setForm({ ...form, is_new: e.target.checked })} className="rounded border-border" />
              <span className="text-sm text-foreground">New Arrival</span>
            </label>
          </div>

          <div className="flex gap-2">
            <Button className="rounded-xl gradient-bg text-primary-foreground border-0" onClick={handleSubmit} disabled={submitting}>
              {submitting ? (editingId ? "Saving..." : "Adding...") : (editingId ? "Save Changes" : "Add Product")}
            </Button>
            <Button variant="outline" className="rounded-xl" onClick={resetForm}>
              Cancel
            </Button>
          </div>

          {/* Gallery images (only for existing products) */}
          {editingId && (
            <div className="pt-4 border-t border-border/50">
              <AdminProductGallery productId={editingId} />
            </div>
          )}
        </motion.div>
      )}

      {/* ── Product Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((p) => (
          <div key={p.id} className={`glass-card rounded-2xl p-4 transition-all ${editingId === p.id ? "ring-2 ring-primary" : ""}`}>
            <div className="flex items-start gap-3">
              <div className="w-16 h-16 rounded-lg bg-muted/50 flex items-center justify-center overflow-hidden flex-shrink-0">
                {p.image_url ? (
                  <img src={p.image_url} alt="" className="w-full h-full object-contain" />
                ) : (
                  <ImageIcon className="w-6 h-6 text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground truncate">{p.name}</p>
                <p className="text-xs text-muted-foreground">{p.brand} · {p.category}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm font-bold text-foreground">₹{Number(p.price).toLocaleString()}</span>
                  {p.original_price && (
                    <span className="text-xs text-muted-foreground line-through">₹{Number(p.original_price).toLocaleString()}</span>
                  )}
                </div>
                <div className="flex gap-1 mt-1">
                  {p.best_seller && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">BEST</span>}
                  {p.is_new && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">NEW</span>}
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <button onClick={() => startEdit(p)} className="p-1.5 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors" title="Edit product">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors" title="Delete product">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {products.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-40" />
          <p className="font-display font-semibold">No products yet</p>
          <p className="text-sm mt-1">Add your first product above</p>
        </div>
      )}
    </div>
  );
};

/* ── Customers ── */
const CustomersTab = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("profiles").select("*").order("created_at", { ascending: false }).then(({ data }) => {
      setCustomers(data || []);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="text-center py-10 text-muted-foreground">Loading customers...</div>;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{customers.length} customers</p>
      {customers.map((c) => (
        <div key={c.id} className="glass-card rounded-2xl p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full gradient-bg flex items-center justify-center text-primary-foreground font-bold text-sm flex-shrink-0">
            {(c.full_name || "U")[0].toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">{c.full_name || "Unnamed"}</p>
            <p className="text-xs text-muted-foreground">{c.phone || "No phone"}</p>
          </div>
          <p className="text-xs text-muted-foreground">{new Date(c.created_at).toLocaleDateString("en-IN")}</p>
        </div>
      ))}
    </div>
  );
};

export default Admin;
