import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { JalaliDatePicker } from "@/modules/shared/ui/JalaliDatePicker";
import { Search, Plus, Trash2, ChevronLeft, ChevronRight, ToggleLeft, ToggleRight } from "lucide-react";

const PAGE_SIZE = 15;

export default function DiscountListPage() {
  const discounts = useQuery(api.discounts.list);
  const createDiscount = useMutation(api.discounts.create);
  const updateDiscount = useMutation(api.discounts.update);
  const removeDiscount = useMutation(api.discounts.remove);

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percentage" | "fixed">("percentage");
  const [value, setValue] = useState(0);
  const [minOrder, setMinOrder] = useState(0);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [usageLimit, setUsageLimit] = useState(0);

  const generateCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";
    for (let i = 0; i < 8; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
    setCode(result);
  };

  const handleCreate = async () => {
    if (!code) { toast.error("کد تخفیف را وارد کنید."); return; }
    try {
      await createDiscount({
        code, type, value, minOrderAmount: minOrder || undefined,
        startDate: startDate ? new Date(startDate).getTime() : Date.now(),
        endDate: endDate ? new Date(endDate).getTime() : Date.now() + 30 * 86400000,
        usageLimit: usageLimit || undefined,
      });
      toast.success("تخفیف ایجاد شد.");
      setShowForm(false); setCode(""); setValue(0);
    } catch { toast.error("خطا در ایجاد تخفیف."); }
  };

  const toggleActive = async (discountId: string, currentStatus: boolean) => {
    try {
      await updateDiscount({ discountId: discountId as any, isActive: !currentStatus });
      toast.success(currentStatus ? "تخفیف غیرفعال شد." : "تخفیف فعال شد.");
    } catch { toast.error("خطا در تغییر وضعیت."); }
  };

  const filtered = (discounts || []).filter((d: any) => !search || d.code.toLowerCase().includes(search.toLowerCase()));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">تخفیف‌ها</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{filtered.length} کد تخفیف</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
          <Plus className="h-4 w-4" /> تخفیف جدید
        </button>
      </div>

      {showForm && (
        <div className="clay-card p-6 space-y-4 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex gap-2">
              <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="کد تخفیف" className="clay-input flex-1 p-3 text-sm outline-none font-mono" />
              <button onClick={generateCode} className="clay-button px-3" title="پیشنهاد کد">🔄</button>
            </div>
            <div>
              <select value={type} onChange={(e) => setType(e.target.value as any)} className="clay-input w-full p-3 text-sm outline-none">
                <option value="percentage">درصدی</option>
                <option value="fixed">مبلغ ثابت</option>
              </select>
            </div>
            <input type="number" value={value || ""} onChange={(e) => setValue(Number(e.target.value))} placeholder="مقدار تخفیف" className="clay-input p-3 text-sm outline-none" />
            <input type="number" value={minOrder || ""} onChange={(e) => setMinOrder(Number(e.target.value))} placeholder="حداقل مبلغ سفارش" className="clay-input p-3 text-sm outline-none" />
            <div className="relative z-20">
              <label className="text-xs text-muted-foreground mb-1 block">تاریخ شروع</label>
              <JalaliDatePicker label="" value={startDate} onChange={setStartDate} />
            </div>
            <div className="relative z-20">
              <label className="text-xs text-muted-foreground mb-1 block">تاریخ پایان</label>
              <JalaliDatePicker label="" value={endDate} onChange={setEndDate} />
            </div>
            <input type="number" value={usageLimit || ""} onChange={(e) => setUsageLimit(Number(e.target.value))} placeholder="محدودیت استفاده (اختیاری)" className="clay-input p-3 text-sm outline-none" />
          </div>
          <div className="flex gap-2">
            <button onClick={handleCreate} className="clay-button px-4 py-2 text-sm font-semibold">ایجاد</button>
            <button onClick={() => setShowForm(false)} className="clay-button px-4 py-2 text-sm bg-muted text-foreground">انصراف</button>
          </div>
        </div>
      )}

      <div className="clay-card overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/50">
            <th className="p-3 text-right text-xs font-medium text-muted-foreground">کد</th>
            <th className="p-3 text-right text-xs font-medium text-muted-foreground">نوع</th>
            <th className="p-3 text-right text-xs font-medium text-muted-foreground">مقدار</th>
            <th className="p-3 text-center text-xs font-medium text-muted-foreground">وضعیت</th>
            <th className="p-3 text-center text-xs font-medium text-muted-foreground">عملیات</th>
          </tr></thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr><td colSpan={5} className="p-8 text-center text-muted-foreground text-xs">تخفیفی یافت نشد.</td></tr>
            ) : paginated.map((d: any) => (
              <tr key={d._id} className="border-b hover:bg-muted/30 transition-colors">
                <td className="p-3 font-mono text-xs font-medium">{d.code}</td>
                <td className="p-3 text-xs">{d.type === "percentage" ? "درصدی" : "مبلغ ثابت"}</td>
                <td className="p-3 text-xs">{d.type === "percentage" ? `${d.value}%` : `${d.value.toLocaleString("fa-IR")} تومان`}</td>
                <td className="p-3 text-center">
                  <button
                    onClick={() => toggleActive(d._id, d.isActive)}
                    className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                      d.isActive
                        ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                    title={d.isActive ? "کلیک برای غیرفعال کردن" : "کلیک برای فعال کردن"}
                  >
                    {d.isActive ? (
                      <><ToggleRight className="h-3.5 w-3.5" /> فعال</>
                    ) : (
                      <><ToggleLeft className="h-3.5 w-3.5" /> غیرفعال</>
                    )}
                  </button>
                </td>
                <td className="p-3 text-center">
                  <button onClick={() => { if (confirm("حذف شود؟")) { removeDiscount({ discountId: d._id }); toast.success("حذف شد."); } }} className="p-1.5 rounded-lg hover:bg-rose-50 transition-colors">
                    <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground py-2">
          <span>صفحه {page} از {totalPages}</span>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page <= 1} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
            <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page >= totalPages} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
          </div>
        </div>
      )}
    </div>
  );
}
