import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Plus, Tag, Trash2, Edit3 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function BrandListPage() {
  const brands = useQuery(api.brands.list);
  const createBrand = useMutation(api.brands.create);
  const updateBrand = useMutation(api.brands.update);
  const removeBrand = useMutation(api.brands.remove);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const resetForm = () => { setName(""); setDescription(""); setEditId(null); };

  const handleSave = async () => {
    if (!name) { toast.error("نام برند را وارد کنید."); return; }
    try {
      if (editId) {
        await updateBrand({ brandId: editId as any, name, description: description || undefined });
        toast.success("برند بروزرسانی شد.");
      } else {
        await createBrand({ name, description: description || undefined });
        toast.success("برند جدید ایجاد شد.");
      }
      setShowForm(false); resetForm();
    } catch { toast.error("خطا در ذخیره‌سازی."); }
  };

  const handleEdit = (b: any) => {
    setEditId(b._id);
    setName(b.name);
    setDescription(b.description || "");
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("آیا از حذف این برند مطمئن هستید؟")) return;
    try {
      await removeBrand({ brandId: id as any });
      toast.success("برند حذف شد.");
    } catch (error: any) {
      toast.error(error.message || "خطا در حذف.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">برندها و تولیدکنندگان</h1>
          <p className="text-sm text-muted-foreground mt-0.5">مدیریت برندهای محصولات فروشگاه</p>
        </div>
        <button onClick={() => { resetForm(); setShowForm(!showForm); }} className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
          <Plus className="h-4 w-4" /> {editId ? "ویرایش" : "برند جدید"}
        </button>
      </div>
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">نام برند *</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="نام برند" className="clay-input p-3 text-sm outline-none" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">توضیحات</label>
              <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="توضیحات (اختیاری)" className="clay-input p-3 text-sm outline-none" />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleSave} className="clay-button px-6 py-2 text-sm font-semibold">{editId ? "بروزرسانی" : "ذخیره"}</button>
            <button onClick={() => { setShowForm(false); resetForm(); }} className="clay-surface px-6 py-2 text-sm font-medium hover:bg-muted transition-colors">انصراف</button>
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
              <div className="flex items-center gap-2">
                <span className={`clay-badge px-3 py-1 text-[11px] font-medium ${b.isActive ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>{b.isActive ? "فعال" : "غیرفعال"}</span>
                <button onClick={() => handleEdit(b)} className="clay-icon flex h-8 w-8 items-center justify-center rounded-lg bg-muted hover:bg-accent transition-colors">
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => handleDelete(b._id)} className="clay-icon flex h-8 w-8 items-center justify-center rounded-lg bg-destructive/10 hover:bg-destructive/20 text-destructive transition-colors">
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
