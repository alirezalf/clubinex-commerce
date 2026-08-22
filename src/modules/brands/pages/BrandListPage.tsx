import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Plus, Tag, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function BrandListPage() {
  const brands = useQuery(api.brands.list);
  const createBrand = useMutation(api.brands.create);
  const removeBrand = useMutation(api.brands.remove);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleCreate = async () => {
    if (!name) { toast.error("نام برند را وارد کنید."); return; }
    try {
      await createBrand({ name, description: description || undefined });
      toast.success("برند جدید ایجاد شد.");
      setShowForm(false); setName(""); setDescription("");
    } catch { toast.error("خطا در ایجاد برند."); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">برندها و تولیدکنندگان</h1>
          <p className="text-sm text-muted-foreground mt-0.5">مدیریت برندهای محصولات فروشگاه</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
          <Plus className="h-4 w-4" /> برند جدید
        </button>
      </div>
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="نام برند" className="clay-input p-3 text-sm outline-none" />
            <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="توضیحات (اختیاری)" className="clay-input p-3 text-sm outline-none" />
          </div>
          <div className="flex gap-2">
            <button onClick={handleCreate} className="clay-button px-4 py-2 text-sm font-semibold">ذخیره</button>
            <button onClick={() => setShowForm(false)} className="clay-button px-4 py-2 text-sm bg-muted text-foreground">انصراف</button>
          </div>
        </motion.div>
      )}
      {!brands || brands.length === 0 ? (
        <div className="clay-card p-12 text-center"><Tag className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" /><p className="text-muted-foreground">هنوز برندی ایجاد نشده.</p></div>
      ) : (
        <div className="space-y-3">
          {brands.map((b, i) => (
            <motion.div key={b._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="clay-card p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="clay-icon flex h-10 w-10 items-center justify-center bg-primary/10 text-primary font-bold text-sm">{b.name[0]}</div>
                <div>
                  <p className="font-semibold text-sm">{b.name}</p>
                  <p className="text-[11px] text-muted-foreground">{b.description || "بدون توضیحات"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`clay-badge px-3 py-1 text-[11px] font-medium ${b.isActive ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>{b.isActive ? "فعال" : "غیرفعال"}</span>
                <button onClick={() => { removeBrand({ brandId: b._id }); toast.success("برند حذف شد."); }} className="text-rose-500 hover:text-rose-700"><Trash2 className="h-4 w-4" /></button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
