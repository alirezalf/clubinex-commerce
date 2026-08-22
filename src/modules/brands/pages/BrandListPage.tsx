import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Plus, Tag, Trash2, Edit3, Search } from "lucide-react";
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
  const [logo, setLogo] = useState("");
  const [search, setSearch] = useState("");

  const resetForm = () => { setName(""); setDescription(""); setLogo(""); setEditId(null); };

  const handleSave = async () => {
    if (!name) { toast.error("نام برند را وارد کنید."); return; }
    try {
      if (editId) {
        await updateBrand({ brandId: editId as any, name, description: description || undefined, logo: logo || undefined });
        toast.success("برند بروزرسانی شد.");
      } else {
        await createBrand({ name, description: description || undefined, logo: logo || undefined });
        toast.success("برند جدید ایجاد شد.");
      }
      setShowForm(false); resetForm();
    } catch { toast.error("خطا در ذخیره‌سازی."); }
  };

  const handleEdit = (b: any) => {
    setEditId(b._id); setName(b.name); setDescription(b.description || ""); setLogo(b.logo || "");
    setShowForm(true);
  };

  const handleToggleActive = async (b: any) => {
    try {
      await updateBrand({ brandId: b._id, isActive: !b.isActive });
      toast.success(b.isActive ? "برند غیرفعال شد." : "برند فعال شد.");
    } catch { toast.error("خطا."); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("آیا از حذف این برند مطمئن هستید؟")) return;
    try { await removeBrand({ brandId: id as any }); toast.success("برند حذف شد."); }
    catch (error: any) { toast.error(error.message || "خطا در حذف."); }
  };

  const filtered = brands?.filter((b) => !search || b.name.toLowerCase().includes(search.toLowerCase())) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">برندها و تولیدکنندگان</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{brands?.length || 0} برند تعریف‌شده</p>
        </div>
        <button onClick={() => { resetForm(); setShowForm(!showForm); }} className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
          <Plus className="h-4 w-4" /> {editId ? "ویرایش" : "برند جدید"}
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">نام برند *</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثلاً Samsung" className="clay-input p-3 text-sm outline-none" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">توضیحات</label>
              <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="توضیحات اختیاری" className="clay-input p-3 text-sm outline-none" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">لینک لوگو</label>
              <input value={logo} onChange={(e) => setLogo(e.target.value)} placeholder="https://..." className="clay-input p-3 text-sm outline-none" dir="ltr" />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleSave} className="clay-button px-6 py-2 text-sm font-semibold">{editId ? "بروزرسانی" : "ذخیره"}</button>
            <button onClick={() => { setShowForm(false); resetForm(); }} className="clay-surface px-6 py-2 text-sm font-medium hover:bg-muted transition-colors">انصراف</button>
          </div>
        </motion.div>
      )}

      {/* Search */}
      <div className="clay-card p-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="جستجوی برند..." className="clay-input h-10 w-full pl-9 pr-3 text-sm outline-none" />
        </div>
      </div>

      {!filtered || filtered.length === 0 ? (
        <div className="clay-card p-12 text-center"><Tag className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" /><p className="text-muted-foreground">هنوز برندی ایجاد نشده.</p></div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b: any, i: number) => (
            <motion.div key={b._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="clay-card p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                {b.logo ? (
                  <div className="h-12 w-12 rounded-xl overflow-hidden bg-muted border border-gray-100 shrink-0">
                    <img src={b.logo} alt={b.name} className="h-full w-full object-contain p-1" />
                  </div>
                ) : (
                  <div className="clay-icon flex h-12 w-12 items-center justify-center bg-primary/10 text-primary font-bold text-lg shrink-0">{b.name[0]}</div>
                )}
                <div>
                  <p className="font-semibold text-sm">{b.name}</p>
                  <p className="text-[11px] text-muted-foreground">{b.description || "بدون توضیحات"} · /{b.slug}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleToggleActive(b)} className={`clay-badge px-3 py-1 text-[11px] font-medium cursor-pointer transition-colors ${b.isActive ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200" : "bg-rose-100 text-rose-700 hover:bg-rose-200"}`}>
                  {b.isActive ? "فعال" : "غیرفعال"}
                </button>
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
