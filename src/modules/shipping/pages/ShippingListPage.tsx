import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Plus, Truck, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { SHIPPING_TYPES } from "@/config/constants";

export default function ShippingListPage() {
  const methods = useQuery(api.shipping.list);
  const createMethod = useMutation(api.shipping.create);
  const removeMethod = useMutation(api.shipping.remove);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [nameFa, setNameFa] = useState("");
  const [type, setType] = useState("post");
  const [cost, setCost] = useState(0);

  const handleCreate = async () => {
    if (!name || !nameFa) { toast.error("لطفاً نام انگلیسی و فارسی را وارد کنید."); return; }
    try {
      await createMethod({ name, nameFa, type: type as any, cost });
      toast.success("روش ارسال جدید اضافه شد.");
      setShowForm(false); setName(""); setNameFa(""); setCost(0);
    } catch { toast.error("خطا در ایجاد روش ارسال."); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">روش‌های ارسال کالا</h1>
          <p className="text-sm text-muted-foreground mt-0.5">تعریف و مدیریت روش‌های ارسال سفارشات</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
          <Plus className="h-4 w-4" /> روش جدید
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-6 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="نام انگلیسی" className="clay-input p-3 text-sm outline-none" />
            <input value={nameFa} onChange={(e) => setNameFa(e.target.value)} placeholder="نام فارسی" className="clay-input p-3 text-sm outline-none" />
            <select value={type} onChange={(e) => setType(e.target.value)} className="clay-input p-3 text-sm outline-none">
              {SHIPPING_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <input type="number" value={cost || ""} onChange={(e) => setCost(Number(e.target.value))} placeholder="هزینه (تومان)" className="clay-input p-3 text-sm outline-none" />
          </div>
          <div className="flex gap-2">
            <button onClick={handleCreate} className="clay-button px-4 py-2 text-sm font-semibold">ذخیره</button>
            <button onClick={() => setShowForm(false)} className="clay-button px-4 py-2 text-sm bg-muted text-foreground">انصراف</button>
          </div>
        </motion.div>
      )}

      {!methods || methods.length === 0 ? (
        <div className="clay-card p-12 text-center">
          <Truck className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">هنوز روش ارسالی تعریف نشده است.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {methods.map((m, i) => (
            <motion.div key={m._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="clay-card p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="clay-icon flex h-10 w-10 items-center justify-center bg-primary/10 text-primary"><Truck className="h-4 w-4" /></div>
                <div>
                  <p className="font-semibold text-sm">{m.nameFa}</p>
                  <p className="text-[11px] text-muted-foreground">{m.name} · {SHIPPING_TYPES.find((t) => t.value === m.type)?.label}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-primary text-sm">{m.cost.toLocaleString("fa-IR")} تومان</span>
                <button onClick={() => { removeMethod({ shippingId: m._id }); toast.success("روش ارسال حذف شد."); }} className="text-rose-500 hover:text-rose-700">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
