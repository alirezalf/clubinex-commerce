import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";
import { Loader2, Save, Plus, Trash2, Search, Languages } from "lucide-react";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { SectionHeader } from "../components/SettingsUI";

/**
 * بخش ویرایشگر جدولی ترجمه‌ها
 * مدیریت کلمات متقابل فارسی و انگلیسی
 * قابلیت جستجو، فیلتر، افزودن و حذف ترجمه‌ها
 */

const CATEGORIES = [
  { id: "app", label: "برنامه" },
  { id: "nav", label: "ناوبری" },
  { id: "product", label: "محصولات" },
  { id: "cart", label: "سبد خرید" },
  { id: "order", label: "سفارشات" },
  { id: "payment", label: "پرداخت" },
  { id: "settings", label: "تنظیمات" },
  { id: "auth", label: "احراز هویت" },
  { id: "common", label: "مشترک" },
];

export default function TranslationsSection() {
  const translations = useQuery(api.contentPages.listTranslations);
  const upsertTranslation = useMutation(api.contentPages.upsertTranslation);
  const deleteTranslation = useMutation(api.contentPages.deleteTranslation);

  const confirmDialog = useConfirm();
  const [category, setCategory] = useState("app");
  const [searchQuery, setSearchQuery] = useState("");
  const [newKey, setNewKey] = useState("");
  const [newFa, setNewFa] = useState("");
  const [newEn, setNewEn] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // فیلتر ترجمه‌ها
  const filtered = (translations || []).filter((t) => {
    const matchCategory = !category || t.category === category;
    const matchSearch = !searchQuery || t.key.toLowerCase().includes(searchQuery.toLowerCase()) || t.fa.includes(searchQuery) || t.en.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const handleAdd = async () => {
    if (!newKey.trim() || !newFa.trim()) return toast.error("کلید و متن فارسی الزامی است.");
    setIsSaving(true);
    try {
      await upsertTranslation({ key: newKey.trim(), fa: newFa, en: newEn, category });
      toast.success("ترجمه ذخیره شد.");
      setNewKey(""); setNewFa(""); setNewEn("");
    } catch { toast.error("خطا."); } finally { setIsSaving(false); }
  };

  const handleUpdate = async (id: Id<"translations">, key: string, fa: string, en: string, cat?: string) => {
    try {
      await upsertTranslation({ key, fa, en, category: cat });
    } catch { toast.error("خطا در بروزرسانی."); }
  };

  const handleDelete = async (id: Id<"translations">) => {
    if (!await confirmDialog({ title: "حذف ترجمه", message: "آیا از حذف این ترجمه اطمینان دارید؟", variant: "danger" })) return;
    try {
      await deleteTranslation({ id });
      toast.success("ترجمه حذف شد.");
    } catch { toast.error("خطا."); }
  };

  return (
    <div className="space-y-6">
      <SectionHeader title="ویرایشگر ترجمه‌ها (چندزبانه)" description="مدیریت کلمات متقابل فارسی و انگلیسی برای تمام بخش‌های سایت." gradient="from-teal-50 to-emerald-50 border-teal-200/50" />

      {/* فیلترها */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="جستجو در کلید، متن فارسی یا انگلیسی..." className="w-full pr-10 pl-3 py-2 rounded-xl border bg-card text-[13px] outline-none border-border focus:border-primary/40 transition-all" />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border bg-card px-3 py-2 text-[13px] outline-none border-border focus:border-primary/40 transition-all">
          <option value="">همه دسته‌ها</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </div>

      {/* فرم افزودن جدید */}
      <div className="rounded-xl border bg-card p-4 space-y-3">
        <p className="text-sm font-medium flex items-center gap-2"><Plus className="h-4 w-4" /> افزودن ترجمه جدید</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[10px] font-medium text-muted-foreground mb-1">کلید</label>
            <input type="text" value={newKey} onChange={(e) => setNewKey(e.target.value)} placeholder="nav.home" className="w-full rounded-lg border bg-background px-2.5 py-2 text-[12px] outline-none border-border font-mono" />
          </div>
          <div>
            <label className="block text-[10px] font-medium text-muted-foreground mb-1">فارسی</label>
            <input type="text" value={newFa} onChange={(e) => setNewFa(e.target.value)} placeholder="خانه" className="w-full rounded-lg border bg-background px-2.5 py-2 text-[12px] outline-none border-border" />
          </div>
          <div>
            <label className="block text-[10px] font-medium text-muted-foreground mb-1">English</label>
            <input type="text" value={newEn} onChange={(e) => setNewEn(e.target.value)} placeholder="Home" className="w-full rounded-lg border bg-background px-2.5 py-2 text-[12px] outline-none border-border" />
          </div>
          <div className="flex items-end">
            <button onClick={handleAdd} disabled={isSaving} className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-[12px] font-semibold hover:opacity-90 transition-all disabled:opacity-50">
              {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} افزودن
            </button>
          </div>
        </div>
      </div>

      {/* جدول ترجمه‌ها */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="px-4 py-2.5 border-b bg-muted/30 flex items-center justify-between">
          <p className="text-xs font-medium text-muted-foreground">{filtered.length} ترجمه</p>
          <div className="flex items-center gap-1.5"><Languages className="h-3.5 w-3.5 text-muted-foreground" /><span className="text-[10px] text-muted-foreground">جدول ترجمه‌ها</span></div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b bg-muted/20">
                <th className="p-2.5 text-right font-medium text-muted-foreground w-40">کلید</th>
                <th className="p-2.5 text-right font-medium text-muted-foreground">فارسی</th>
                <th className="p-2.5 text-right font-medium text-muted-foreground">English</th>
                <th className="p-2.5 text-center font-medium text-muted-foreground w-10"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">ترجمه‌ای یافت نشد.</td></tr>
              ) : filtered.map((t) => (
                <TranslationRow key={t._id} t={t} onUpdate={handleUpdate} onDelete={handleDelete} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/** ردیف جدول ترجمه با قابلیت ویرایش درون‌خطی */
function TranslationRow({ t, onUpdate, onDelete }: {
  t: { _id: Id<"translations">; key: string; fa: string; en: string; category?: string };
  onUpdate: (id: Id<"translations">, key: string, fa: string, en: string, cat?: string) => void;
  onDelete: (id: Id<"translations">) => void;
}) {
  const [fa, setFa] = useState(t.fa);
  const [en, setEn] = useState(t.en);
  const [dirty, setDirty] = useState(false);

  const handleBlur = () => {
    if (dirty) {
      onUpdate(t._id, t.key, fa, en, t.category);
      setDirty(false);
    }
  };

  return (
    <tr className="border-b last:border-0 hover:bg-muted/10">
      <td className="p-2.5 font-mono text-muted-foreground">{t.key}</td>
      <td className="p-2.5">
        <input type="text" value={fa} onChange={(e) => { setFa(e.target.value); setDirty(true); }} onBlur={handleBlur} className="w-full bg-transparent outline-none text-[12px] hover:bg-muted/30 focus:bg-muted/50 rounded px-1.5 py-0.5 transition-colors" />
      </td>
      <td className="p-2.5">
        <input type="text" value={en} onChange={(e) => { setEn(e.target.value); setDirty(true); }} onBlur={handleBlur} className="w-full bg-transparent outline-none text-[12px] hover:bg-muted/30 focus:bg-muted/50 rounded px-1.5 py-0.5 transition-colors" />
      </td>
      <td className="p-2.5 text-center">
        <button onClick={() => onDelete(t._id)} className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
          <Trash2 className="h-3 w-3" />
        </button>
      </td>
    </tr>
  );
}
