import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Plus, Trash2, Tag, Edit3, Calendar, RefreshCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

function generateCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 8; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export default function DiscountListPage() {
  const discounts = useQuery(api.discounts.list);
  const createDiscount = useMutation(api.discounts.create);
  const removeDiscount = useMutation(api.discounts.remove);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percentage" | "fixed">("percentage");
  const [value, setValue] = useState(0);
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split("T")[0];
  });
  const [usageLimit, setUsageLimit] = useState<number | undefined>(undefined);
  const [minOrderAmount, setMinOrderAmount] = useState<number | undefined>(undefined);

  const resetForm = () => {
    setCode(""); setType("percentage"); setValue(0); setEditId(null);
    setStartDate(new Date().toISOString().split("T")[0]);
    const d = new Date(); d.setDate(d.getDate() + 30); setEndDate(d.toISOString().split("T")[0]);
    setUsageLimit(undefined); setMinOrderAmount(undefined);
  };

  const handleCreate = async () => {
    if (!code) { toast.error("لطفاً کد تخفیف را وارد کنید."); return; }
    try {
      await createDiscount({
        code: code.toUpperCase(),
        type,
        value,
        startDate: new Date(startDate).getTime(),
        endDate: new Date(endDate).getTime(),
        usageLimit,
        minOrderAmount,
      });
      toast.success("کد تخفیف با موفقیت ایجاد شد.");
      setShowForm(false); resetForm();
    } catch (error: any) { toast.error(error.message || "خطا در ایجاد کد تخفیف."); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("آیا از حذف این کد تخفیف مطمئن هستید؟")) return;
    try { await removeDiscount({ discountId: id as any }); toast.success("حذف شد."); }
    catch (error: any) { toast.error(error.message || "خطا در حذف."); }
  };

  const handleEdit = (d: any) => {
    setEditId(d._id);
    setCode(d.code);
    setType(d.type);
    setValue(d.value);
    setStartDate(new Date(d.startDate).toISOString().split("T")[0]);
    setEndDate(new Date(d.endDate).toISOString().split("T")[0]);
    setUsageLimit(d.usageLimit);
    setMinOrderAmount(d.minOrderAmount);
    setShowForm(true);
  };

  const now = Date.now();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">تخفیف‌ها و کدهای تخفیف</h1>
          <p className="text-sm text-muted-foreground mt-0.5">مدیریت کدهای تخفیف فروشگاه</p>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
          <Plus className="h-4 w-4" /> کد جدید
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Code with auto-suggest */}
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">کد تخفیف</label>
              <div className="flex gap-2">
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="مثلاً SUMMER25"
                  className="clay-input flex-1 p-3 text-sm font-mono outline-none uppercase"
                />
                <button
                  onClick={() => setCode(generateCode())}
                  title="پیشنهاد کد"
                  className="clay-icon flex h-11 w-11 items-center justify-center rounded-xl bg-muted hover:bg-accent transition-colors shrink-0"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Type */}
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">نوع تخفیف</label>
              <select value={type} onChange={(e) => setType(e.target.value as any)} className="clay-input w-full p-3 text-sm outline-none">
                <option value="percentage">درصدی (%)</option>
                <option value="fixed">مبلغ ثابت (تومان)</option>
              </select>
            </div>

            {/* Value */}
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">مقدار تخفیف</label>
              <input
                type="number"
                value={value || ""}
                onChange={(e) => setValue(Number(e.target.value))}
                placeholder={type === "percentage" ? "مثلاً 25" : "مثلاً 500000"}
                className="clay-input w-full p-3 text-sm outline-none"
              />
            </div>

            {/* Start Date */}
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">تاریخ شروع</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="clay-input w-full p-3 text-sm outline-none"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">تاریخ پایان</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="clay-input w-full p-3 text-sm outline-none"
              />
            </div>

            {/* Usage Limit */}
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">حداکثر استفاده (اختیاری)</label>
              <input
                type="number"
                value={usageLimit || ""}
                onChange={(e) => setUsageLimit(e.target.value ? Number(e.target.value) : undefined)}
                placeholder="نامحدود"
                className="clay-input w-full p-3 text-sm outline-none"
              />
            </div>

            {/* Min Order */}
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">حداقل مبلغ سفارش (اختیاری)</label>
              <input
                type="number"
                value={minOrderAmount || ""}
                onChange={(e) => setMinOrderAmount(e.target.value ? Number(e.target.value) : undefined)}
                placeholder="بدون محدودیت"
                className="clay-input w-full p-3 text-sm outline-none"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button onClick={handleCreate} className="clay-button px-6 py-2 text-sm font-semibold">
              {editId ? "بروزرسانی" : "ایجاد کد"}
            </button>
            <button onClick={() => { setShowForm(false); resetForm(); }} className="clay-surface px-6 py-2 text-sm font-medium hover:bg-muted transition-colors">انصراف</button>
          </div>
        </motion.div>
      )}

      {/* Discount List */}
      {!discounts || discounts.length === 0 ? (
        <div className="clay-card p-12 text-center">
          <Tag className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">هنوز کد تخفیفی ایجاد نشده.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {discounts.map((d: any) => {
            const isExpired = d.endDate < now;
            const isActive = d.isActive && !isExpired;
            return (
              <motion.div key={d._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="clay-icon flex h-12 w-12 items-center justify-center bg-primary/10 text-primary font-mono text-sm font-bold">
                    {d.code.slice(0, 4)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-mono font-bold text-sm">{d.code}</p>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                        {isActive ? "فعال" : isExpired ? "منقضی" : "غیرفعال"}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-[11px] text-muted-foreground">
                      <span>{d.type === "percentage" ? `${d.value}٪` : `${d.value.toLocaleString("fa-IR")} تومان`}</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(d.startDate).toLocaleDateString("fa-IR")} — {new Date(d.endDate).toLocaleDateString("fa-IR")}
                      </span>
                      <span>{d.usedCount || 0}{d.usageLimit ? `/${d.usageLimit}` : ""} استفاده</span>
                      {d.minOrderAmount && <span>حداقل {d.minOrderAmount.toLocaleString("fa-IR")} ت</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleEdit(d)} className="clay-icon flex h-8 w-8 items-center justify-center rounded-lg bg-muted hover:bg-accent transition-colors">
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => handleDelete(d._id)} className="clay-icon flex h-8 w-8 items-center justify-center rounded-lg bg-destructive/10 hover:bg-destructive/20 text-destructive transition-colors">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
