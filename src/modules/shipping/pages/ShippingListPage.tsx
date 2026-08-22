import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Plus, Truck, Trash2, Edit3 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const SHIPPING_TYPES = [
  { value: "pickup", label: "دریافت حضوری" },
  { value: "post", label: "پست پیشتاز" },
  { value: "courier", label: "پیک موتوری" },
  { value: "express", label: "ارسال سریع" },
];

export default function ShippingListPage() {
  const methods = useQuery(api.shipping.list);
  const createMethod = useMutation(api.shipping.create);
  const updateMethod = useMutation(api.shipping.update);
  const removeMethod = useMutation(api.shipping.remove);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [nameFa, setNameFa] = useState("");
  const [type, setType] = useState("post");
  const [cost, setCost] = useState(0);
  const [freeShippingMin, setFreeShippingMin] = useState<number | undefined>(undefined);

  const resetForm = () => {
    setName(""); setNameFa(""); setType("post"); setCost(0); setEditId(null); setFreeShippingMin(undefined);
  };

  const handleCreate = async () => {
    if (!name || !nameFa) { toast.error("لطفاً نام انگلیسی و فارسی را وارد کنید."); return; }
    try {
      if (editId) {
        await updateMethod({ shippingId: editId as any, name, nameFa, cost, freeShippingMinAmount: freeShippingMin });
        toast.success("روش ارسال بروزرسانی شد.");
      } else {
        await createMethod({ name, nameFa, type: type as any, cost, freeShippingMinAmount: freeShippingMin });
        toast.success("روش ارسال جدید اضافه شد.");
      }
      setShowForm(false); resetForm();
    } catch (error: any) { toast.error(error.message || "خطا در ذخیره‌سازی."); }
  };

  const handleEdit = (m: any) => {
    setEditId(m._id);
    setName(m.name);
    setNameFa(m.nameFa);
    setType(m.type);
    setCost(m.cost);
    setFreeShippingMin(m.freeShippingMinAmount);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("آیا از حذف این روش ارسال مطمئن هستید؟")) return;
    try {
      await removeMethod({ shippingId: id as any });
      toast.success("حذف شد.");
    } catch (error: any) {
      toast.error(error.message || "خطا در حذف.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">روش‌های ارسال کالا</h1>
          <p className="text-sm text-muted-foreground mt-0.5">مدیریت روش‌های ارسال و حمل و نقل</p>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
          <Plus className="h-4 w-4" /> روش جدید
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">نام فارسی</label>
              <input value={nameFa} onChange={(e) => setNameFa(e.target.value)} placeholder="مثلاً پست پیشتاز" className="clay-input w-full p-3 text-sm outline-none" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">نام انگلیسی</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="mثلاً Post" className="clay-input w-full p-3 text-sm outline-none" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">نوع ارسال</label>
              <select value={type} onChange={(e) => setType(e.target.value)} className="clay-input w-full p-3 text-sm outline-none">
                {SHIPPING_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">هزینه ارسال (تومان)</label>
              <input type="number" value={cost || ""} onChange={(e) => setCost(Number(e.target.value))} placeholder="0 = رایگان" className="clay-input w-full p-3 text-sm outline-none" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">ارسال رایگان بالای (تومان)</label>
              <input type="number" value={freeShippingMin || ""} onChange={(e) => setFreeShippingMin(e.target.value ? Number(e.target.value) : undefined)} placeholder="اختیاری" className="clay-input w-full p-3 text-sm outline-none" />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleCreate} className="clay-button px-6 py-2 text-sm font-semibold">{editId ? "بروزرسانی" : "افزودن"}</button>
            <button onClick={() => { setShowForm(false); resetForm(); }} className="clay-surface px-6 py-2 text-sm font-medium hover:bg-muted transition-colors">انصراف</button>
          </div>
        </motion.div>
      )}

      {/* List */}
      {!methods || methods.length === 0 ? (
        <div className="clay-card p-12 text-center">
          <Truck className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">هنوز روش ارسالی تعریف نشده.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {methods.map((m: any) => (
            <motion.div key={m._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="clay-icon flex h-12 w-12 items-center justify-center bg-primary/10 text-primary">
                  <Truck className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{m.nameFa}</p>
                  <div className="flex items-center gap-3 mt-0.5 text-[11px] text-muted-foreground">
                    <span>{SHIPPING_TYPES.find((t) => t.value === m.type)?.label || m.type}</span>
                    <span>{m.cost === 0 ? "رایگان" : `${m.cost.toLocaleString("fa-IR")} تومان`}</span>
                    {m.freeShippingMinAmount && <span>ارسال رایگان بالای {m.freeShippingMinAmount.toLocaleString("fa-IR")} ت</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleEdit(m)} className="clay-icon flex h-8 w-8 items-center justify-center rounded-lg bg-muted hover:bg-accent transition-colors">
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => handleDelete(m._id)} className="clay-icon flex h-8 w-8 items-center justify-center rounded-lg bg-destructive/10 hover:bg-destructive/20 text-destructive transition-colors">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
