import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Plus, Trash2, Tag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function DiscountListPage() {
  const discounts = useQuery(api.discounts.list);
  const createDiscount = useMutation(api.discounts.create);
  const removeDiscount = useMutation(api.discounts.remove);
  const [showForm, setShowForm] = useState(false);
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percentage" | "fixed">("percentage");
  const [value, setValue] = useState(0);
  const [usageLimit, setUsageLimit] = useState<number | undefined>(undefined);

  const handleCreate = async () => {
    if (!code) {
      toast.error("کد تخفیف را وارد کنید");
      return;
    }
    try {
      const now = Date.now();
      await createDiscount({
        code,
        type,
        value,
        startDate: now,
        endDate: now + 30 * 24 * 60 * 60 * 1000,
        usageLimit,
      });
      toast.success("تخفیف ایجاد شد");
      setShowForm(false);
      setCode("");
      setValue(0);
    } catch (error: any) {
      toast.error(error.message || "خطا در ایجاد تخفیف");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">تخفیف‌ها</h1>
          <p className="text-sm text-muted-foreground">مدیریت کدهای تخفیف</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold"
        >
          <Plus className="h-4 w-4" />
          تخفیف جدید
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-6 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="کد تخفیف"
              className="clay-input p-3 text-sm outline-none"
            />
            <select value={type} onChange={(e) => setType(e.target.value as any)} className="clay-input p-3 text-sm outline-none">
              <option value="percentage">درصدی</option>
              <option value="fixed">مبلغ ثابت</option>
            </select>
            <input
              type="number"
              value={value || ""}
              onChange={(e) => setValue(Number(e.target.value))}
              placeholder={type === "percentage" ? "درصد" : "مبلغ"}
              className="clay-input p-3 text-sm outline-none"
            />
            <input
              type="number"
              value={usageLimit || ""}
              onChange={(e) => setUsageLimit(Number(e.target.value) || undefined)}
              placeholder="حد استفاده (اختیاری)"
              className="clay-input p-3 text-sm outline-none"
            />
          </div>
          <div className="flex gap-2">
            <button onClick={handleCreate} className="clay-button px-4 py-2 text-sm font-semibold">ذخیره</button>
            <button onClick={() => setShowForm(false)} className="clay-button px-4 py-2 text-sm bg-muted text-foreground">لغو</button>
          </div>
        </motion.div>
      )}

      {!discounts || discounts.length === 0 ? (
        <div className="clay-card p-12 text-center">
          <Tag className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">هنوز تخفیفی ایجاد نشده</p>
        </div>
      ) : (
        <div className="space-y-3">
          {discounts.map((d, i) => (
            <motion.div
              key={d._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="clay-card p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="clay-icon flex h-10 w-10 items-center justify-center bg-primary/10 text-primary">
                  <Tag className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{d.code}</p>
                  <p className="text-xs text-muted-foreground">
                    {d.type === "percentage" ? `${d.value}%` : `${d.value.toLocaleString("fa-IR")} ت`}
                    {d.usageLimit ? ` · ${d.usedCount}/${d.usageLimit} استفاده` : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`clay-badge px-3 py-1 text-xs ${d.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                  {d.isActive ? "فعال" : "غیرفعال"}
                </span>
                <button
                  onClick={() => {
                    removeDiscount({ discountId: d._id });
                    toast.success("حذف شد");
                  }}
                  className="text-red-500 hover:text-red-700"
                >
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
