import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Package, MapPin, FileText, LogOut, ChevronRight, Plus, Trash2, Edit2, Save, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type TabKey = "profile" | "orders" | "addresses" | "prescriptions";

const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: "profile", label: "My Profile", icon: <User className="w-4 h-4" /> },
  { key: "orders", label: "Orders", icon: <Package className="w-4 h-4" /> },
  { key: "addresses", label: "Addresses", icon: <MapPin className="w-4 h-4" /> },
  { key: "prescriptions", label: "Prescriptions", icon: <FileText className="w-4 h-4" /> },
];

/* ── Profile Tab ── */
const ProfileTab = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState({ full_name: "", phone: "" });
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("id", user.id).single().then(({ data }) => {
      if (data) setProfile({ full_name: data.full_name || "", phone: data.phone || "" });
    });
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update({ full_name: profile.full_name, phone: profile.phone }).eq("id", user.id);
    setSaving(false);
    if (error) { toast.error("Failed to update"); return; }
    toast.success("Profile updated");
    setEditing(false);
  };

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-bold text-lg text-foreground">Personal Information</h2>
          {!editing ? (
            <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
              <Edit2 className="w-3.5 h-3.5 mr-1.5" /> Edit
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditing(false)}><X className="w-3.5 h-3.5 mr-1" /> Cancel</Button>
              <Button size="sm" onClick={handleSave} disabled={saving}><Save className="w-3.5 h-3.5 mr-1" /> Save</Button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-muted-foreground font-medium">Full Name</label>
            {editing ? (
              <input value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            ) : (
              <p className="text-foreground font-medium mt-1">{profile.full_name || "Not set"}</p>
            )}
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium">Email</label>
            <p className="text-foreground font-medium mt-1">{user?.email}</p>
          </div>
          <div>
            <label className="text-xs text-muted-foreground font-medium">Phone</label>
            {editing ? (
              <input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            ) : (
              <p className="text-foreground font-medium mt-1">{profile.phone || "Not set"}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Orders Tab with Delivery Tracking ── */
const OrdersTab = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("orders")
      .select("*, order_items(*, products(name, image_url, brand))")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setOrders(data || []);
        setLoading(false);
      });
  }, [user]);

  const statusColor: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800",
    confirmed: "bg-blue-100 text-blue-800",
    processing: "bg-purple-100 text-purple-800",
    shipped: "bg-indigo-100 text-indigo-800",
    delivered: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-red-100 text-red-800",
  };

  const trackingSteps = ["confirmed", "processing", "shipped", "delivered"];

  const getStepIndex = (status: string) => {
    if (status === "pending") return -1;
    if (status === "cancelled") return -2;
    return trackingSteps.indexOf(status);
  };

  if (loading) return <div className="text-center py-10 text-muted-foreground">Loading orders...</div>;

  if (orders.length === 0) {
    return (
      <div className="text-center py-16">
        <Package className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
        <p className="font-display font-semibold text-foreground text-lg">No orders yet</p>
        <p className="text-muted-foreground text-sm mt-1">Your orders will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const stepIdx = getStepIndex(order.status);
        const isExpanded = expandedOrder === order.id;

        return (
          <div key={order.id} className="glass-card rounded-2xl p-5">
            <button
              onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
              className="w-full text-left"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-muted-foreground font-mono">Order #{order.id.slice(0, 8)}</p>
                  <p className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${statusColor[order.status] || "bg-muted text-muted-foreground"}`}>
                    {order.status}
                  </span>
                  <span className="font-display font-bold text-foreground">₹{Number(order.total).toLocaleString()}</span>
                  <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${isExpanded ? "rotate-90" : ""}`} />
                </div>
              </div>
            </button>

            {/* Items */}
            {order.order_items?.map((item: any) => (
              <div key={item.id} className="flex items-center gap-3 py-2 border-t border-border/50">
                <div className="w-12 h-12 rounded-lg bg-muted/50 flex items-center justify-center overflow-hidden">
                  {item.products?.image_url ? (
                    <img src={item.products.image_url} alt="" className="w-full h-full object-contain" />
                  ) : (
                    <Package className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{item.products?.name || "Product"}</p>
                  <p className="text-xs text-muted-foreground">{item.products?.brand} · Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-semibold text-foreground">₹{Number(item.price).toLocaleString()}</p>
              </div>
            ))}

            {/* Delivery Tracking */}
            {isExpanded && order.status !== "cancelled" && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                className="mt-4 pt-4 border-t border-border/50"
              >
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-4">Delivery Tracking</p>
                
                {/* Progress bar */}
                <div className="flex items-center gap-1 mb-4">
                  {trackingSteps.map((s, i) => (
                    <div key={s} className="flex-1 flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-1 ${
                        i <= stepIdx
                          ? "gradient-bg text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {i <= stepIdx ? "✓" : i + 1}
                      </div>
                      <p className={`text-[10px] font-medium capitalize ${i <= stepIdx ? "text-foreground" : "text-muted-foreground"}`}>
                        {s}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Tracking details */}
                <div className="space-y-2 text-sm">
                  {order.tracking_number && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tracking #</span>
                      <span className="font-medium text-foreground font-mono">{order.tracking_number}</span>
                    </div>
                  )}
                  {order.estimated_delivery && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Est. Delivery</span>
                      <span className="font-medium text-foreground">
                        {new Date(order.estimated_delivery).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    </div>
                  )}
                  {order.shipped_at && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shipped</span>
                      <span className="font-medium text-foreground">
                        {new Date(order.shipped_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    </div>
                  )}
                  {order.delivered_at && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Delivered</span>
                      <span className="font-medium text-foreground">
                        {new Date(order.delivered_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    </div>
                  )}
                  {order.tracking_url && (
                    <a
                      href={order.tracking_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-primary text-xs font-semibold hover:underline mt-2"
                    >
                      Track on courier website →
                    </a>
                  )}
                  {!order.tracking_number && stepIdx < 2 && (
                    <p className="text-xs text-muted-foreground italic">Tracking details will be available once shipped.</p>
                  )}
                </div>
              </motion.div>
            )}

            {isExpanded && order.status === "cancelled" && (
              <div className="mt-4 pt-4 border-t border-border/50">
                <p className="text-sm text-destructive font-medium">This order was cancelled.</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* ── Addresses Tab ── */
const AddressesTab = () => {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ label: "Home", address_line1: "", address_line2: "", city: "", state: "", postal_code: "" });

  const fetchAddresses = () => {
    if (!user) return;
    supabase.from("addresses").select("*").eq("user_id", user.id).order("is_default", { ascending: false }).then(({ data }) => setAddresses(data || []));
  };

  useEffect(fetchAddresses, [user]);

  const handleAdd = async () => {
    if (!user) return;
    const { error } = await supabase.from("addresses").insert({ ...form, user_id: user.id });
    if (error) { toast.error("Failed to add address"); return; }
    toast.success("Address added");
    setShowForm(false);
    setForm({ label: "Home", address_line1: "", address_line2: "", city: "", state: "", postal_code: "" });
    fetchAddresses();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("addresses").delete().eq("id", id);
    toast.success("Address deleted");
    fetchAddresses();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-display font-bold text-lg text-foreground">Saved Addresses</h2>
        <Button size="sm" onClick={() => setShowForm(!showForm)}>
          <Plus className="w-3.5 h-3.5 mr-1" /> Add New
        </Button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Label (Home/Work)" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="col-span-2 px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            <input placeholder="Address Line 1" value={form.address_line1} onChange={(e) => setForm({ ...form, address_line1: e.target.value })} className="col-span-2 px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            <input placeholder="Address Line 2" value={form.address_line2} onChange={(e) => setForm({ ...form, address_line2: e.target.value })} className="col-span-2 px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            <input placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            <input placeholder="PIN Code" value={form.postal_code} onChange={(e) => setForm({ ...form, postal_code: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAdd}>Save Address</Button>
          </div>
        </motion.div>
      )}

      {addresses.length === 0 && !showForm && (
        <div className="text-center py-16">
          <MapPin className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
          <p className="font-display font-semibold text-foreground">No saved addresses</p>
          <p className="text-muted-foreground text-sm mt-1">Add an address for faster checkout</p>
        </div>
      )}

      {addresses.map((addr) => (
        <div key={addr.id} className="glass-card rounded-2xl p-5 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase text-primary bg-primary/10 px-2 py-0.5 rounded-full">{addr.label || "Address"}</span>
              {addr.is_default && <span className="text-[10px] font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded-full">DEFAULT</span>}
            </div>
            <p className="text-sm text-foreground">{addr.address_line1}</p>
            {addr.address_line2 && <p className="text-sm text-foreground">{addr.address_line2}</p>}
            <p className="text-sm text-muted-foreground">{addr.city}, {addr.state} – {addr.postal_code}</p>
          </div>
          <button onClick={() => handleDelete(addr.id)} className="text-muted-foreground hover:text-destructive transition-colors p-1">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

/* ── Prescriptions Tab ── */
const PrescriptionsTab = () => {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    label: "My Prescription",
    right_sphere: "", right_cylinder: "", right_axis: "",
    left_sphere: "", left_cylinder: "", left_axis: "",
    pd: "", notes: "",
  });

  const fetchPrescriptions = () => {
    if (!user) return;
    supabase.from("prescriptions").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).then(({ data }) => setPrescriptions(data || []));
  };

  useEffect(fetchPrescriptions, [user]);

  const handleAdd = async () => {
    if (!user) return;
    const payload: any = { label: form.label, user_id: user.id, notes: form.notes || null };
    if (form.right_sphere) payload.right_sphere = Number(form.right_sphere);
    if (form.right_cylinder) payload.right_cylinder = Number(form.right_cylinder);
    if (form.right_axis) payload.right_axis = Number(form.right_axis);
    if (form.left_sphere) payload.left_sphere = Number(form.left_sphere);
    if (form.left_cylinder) payload.left_cylinder = Number(form.left_cylinder);
    if (form.left_axis) payload.left_axis = Number(form.left_axis);
    if (form.pd) payload.pd = Number(form.pd);

    const { error } = await supabase.from("prescriptions").insert(payload);
    if (error) { toast.error("Failed to save prescription"); return; }
    toast.success("Prescription saved");
    setShowForm(false);
    setForm({ label: "My Prescription", right_sphere: "", right_cylinder: "", right_axis: "", left_sphere: "", left_cylinder: "", left_axis: "", pd: "", notes: "" });
    fetchPrescriptions();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("prescriptions").delete().eq("id", id);
    toast.success("Prescription deleted");
    fetchPrescriptions();
  };

  const numInput = (placeholder: string, value: string, key: string) => (
    <input
      type="number"
      step="0.25"
      placeholder={placeholder}
      value={value}
      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      className="px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 w-full"
    />
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-display font-bold text-lg text-foreground">My Prescriptions</h2>
        <Button size="sm" onClick={() => setShowForm(!showForm)}>
          <Plus className="w-3.5 h-3.5 mr-1" /> Add New
        </Button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-5 space-y-4">
          <input placeholder="Prescription Label" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />

          <div>
            <p className="text-xs font-bold text-muted-foreground mb-2 uppercase tracking-wider">Right Eye (OD)</p>
            <div className="grid grid-cols-3 gap-3">
              {numInput("Sphere", form.right_sphere, "right_sphere")}
              {numInput("Cylinder", form.right_cylinder, "right_cylinder")}
              {numInput("Axis", form.right_axis, "right_axis")}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-muted-foreground mb-2 uppercase tracking-wider">Left Eye (OS)</p>
            <div className="grid grid-cols-3 gap-3">
              {numInput("Sphere", form.left_sphere, "left_sphere")}
              {numInput("Cylinder", form.left_cylinder, "left_cylinder")}
              {numInput("Axis", form.left_axis, "left_axis")}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {numInput("PD (mm)", form.pd, "pd")}
            <input placeholder="Notes (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAdd}>Save Prescription</Button>
          </div>
        </motion.div>
      )}

      {prescriptions.length === 0 && !showForm && (
        <div className="text-center py-16">
          <FileText className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
          <p className="font-display font-semibold text-foreground">No prescriptions saved</p>
          <p className="text-muted-foreground text-sm mt-1">Save your eye prescription for easy reordering</p>
        </div>
      )}

      {prescriptions.map((rx) => (
        <div key={rx.id} className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-semibold text-foreground">{rx.label}</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{new Date(rx.created_at).toLocaleDateString("en-IN")}</span>
              <button onClick={() => handleDelete(rx.id)} className="text-muted-foreground hover:text-destructive transition-colors p-1">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-muted/30 rounded-xl p-3">
              <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1.5">Right Eye (OD)</p>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div><span className="text-muted-foreground">SPH</span><br /><span className="font-semibold text-foreground">{rx.right_sphere ?? "–"}</span></div>
                <div><span className="text-muted-foreground">CYL</span><br /><span className="font-semibold text-foreground">{rx.right_cylinder ?? "–"}</span></div>
                <div><span className="text-muted-foreground">AXIS</span><br /><span className="font-semibold text-foreground">{rx.right_axis ?? "–"}</span></div>
              </div>
            </div>
            <div className="bg-muted/30 rounded-xl p-3">
              <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1.5">Left Eye (OS)</p>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div><span className="text-muted-foreground">SPH</span><br /><span className="font-semibold text-foreground">{rx.left_sphere ?? "–"}</span></div>
                <div><span className="text-muted-foreground">CYL</span><br /><span className="font-semibold text-foreground">{rx.left_cylinder ?? "–"}</span></div>
                <div><span className="text-muted-foreground">AXIS</span><br /><span className="font-semibold text-foreground">{rx.left_axis ?? "–"}</span></div>
              </div>
            </div>
          </div>
          {rx.pd && <p className="text-xs text-muted-foreground mt-2">PD: <span className="font-semibold text-foreground">{rx.pd}mm</span></p>}
          {rx.notes && <p className="text-xs text-muted-foreground mt-1">Notes: {rx.notes}</p>}
        </div>
      ))}
    </div>
  );
};

/* ── Main Profile Page ── */
const Profile = () => {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabKey>("profile");

  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [user, loading, navigate]);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-background"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return null;

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out");
    navigate("/");
  };

  const tabContent: Record<TabKey, React.ReactNode> = {
    profile: <ProfileTab />,
    orders: <OrdersTab />,
    addresses: <AddressesTab />,
    prescriptions: <PrescriptionsTab />,
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4">
          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">My Account</h1>
            <p className="text-muted-foreground text-sm mt-1">{user.email}</p>
          </motion.div>

          <div className="flex flex-col lg:flex-row gap-6">
            {/* Sidebar */}
            <aside className="lg:w-64 flex-shrink-0">
              <div className="glass-card rounded-2xl p-3 lg:sticky lg:top-24">
                <nav className="space-y-1">
                  {tabs.map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        activeTab === tab.key
                          ? "bg-primary text-primary-foreground"
                          : "text-foreground/70 hover:bg-muted/50 hover:text-foreground"
                      }`}
                    >
                      {tab.icon}
                      {tab.label}
                      <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-50" />
                    </button>
                  ))}
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </nav>
              </div>
            </aside>

            {/* Content */}
            <main className="flex-1 min-w-0">
              <motion.div key={activeTab} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
                {tabContent[activeTab]}
              </motion.div>
            </main>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Profile;
