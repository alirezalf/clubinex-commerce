import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { Truck, Plus, Edit3, Trash2, MapPin, Package } from "lucide-react";
import { useConfirm } from "@/components/ui/ConfirmDialog";

export default function ShippingListPage() {
  const methods = useQuery(api.shipping.list);
  const createMethod = useMutation(api.shipping.create);
  const updateMethod = useMutation(api.shipping.update);
  const removeMethod = useMutation(api.shipping.remove);

  const confirmDialog = useConfirm();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [nameFa, setNameFa] = useState("");
  const [type, setType] = useState<string>("post");
  const [cost, setCost] = useState(0);
  const [freeShippingMin, setFreeShippingMin] = useState(0);
  const [regions, setRegions] = useState("");
  const [weightBased, setWeightBased] = useState(false);
  const [baseWeightCost, setBaseWeightCost] = useState(0);
  const [perKgCost, setPerKgCost] = useState(0);

  const resetForm = () => {
    setName(""); setNameFa(""); setType("post"); setCost(0); setFreeShippingMin(0);
    setRegions(""); setWeightBased(false); setBaseWeightCost(0); setPerKgCost(0);
    setEditId(null); setShowForm(false);
  };

  const shippingTypes = [
    { value: "pickup", label: "حضوری" },
    { value: "post", label: "پست پیشتاز" },
    { value: "courier", label: "پیک موتوری" },
    { value: "express", label: "تیپاکس/چاپار/اسنپ‌باکس" },
  ];

  const handleSubmit = async () => {
    if (!name.trim()) { toast.error("نام را وارد کنید."); return; }
    try {
      const payload = {
        name,
        nameFa: nameFa || name,
        type: type as any,
        cost: weightBased ? baseWeightCost : cost,
        freeShippingMinAmount: freeShippingMin || undefined,
        regions: regions ? regions.split(",").map((r) => r.trim()).filter(Boolean) : undefined,
      };
      if (editId) {
        await updateMethod({ shippingId: editId as any, ...payload });
        toast.success("ویرایش شد.");
      } else {
        await createMethod(payload);
        toast.success("روش ارسال اضافه شد.");
      }
      resetForm();
    } catch { toast.error("خطا."); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">روش‌های ارسال</h1>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
          <Plus className="h-4 w-4" /> روش جدید
        </button>
      </div>

      {showForm && (
        <div className="clay-card p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="نام انگلیسی (مثلاً tipax)" className="clay-input p-3 text-sm outline-none" />
            <input value={nameFa} onChange={(e) => setNameFa(e.target.value)} placeholder="نام فارسی (مثلاً تیپاکس)" className="clay-input p-3 text-sm outline-none" />
            <select value={type} onChange={(e) => setType(e.target.value)} className="clay-input p-3 text-sm outline-none">
              {shippingTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            {!weightBased ? (
              <input type="number" value={cost || ""} onChange={(e) => setCost(Number(e.target.value))} placeholder="هزینه ثابت (تومان)" className="clay-input p-3 text-sm outline-none" />
            ) : (
              <div className="flex gap-2">
                <input type="number" value={baseWeightCost || ""} onChange={(e) => setBaseWeightCost(Number(e.target.value))} placeholder="هزینه پایه" className="clay-input p-3 text-sm outline-none flex-1" />
                <input type="number" value={perKgCost || ""} onChange={(e) => setPerKgCost(Number(e.target.value))} placeholder="هزینه هر کیلو" className="clay-input p-3 text-sm outline-none flex-1" />
              </div>
            )}
            <input type="number" value={freeShippingMin || ""} onChange={(e) => setFreeShippingMin(Number(e.target.value))} placeholder="ارسال رایگان از مبلغ (تومان)" className="clay-input p-3 text-sm outline-none" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5"><MapPin className="h-3 w-3" /> مناطق تحت پوشش</label>
              <input value={regions} onChange={(e) => setRegions(e.target.value)} placeholder="تهران، اصفهان، شیراز (با کاما)" className="clay-input p-3 text-sm outline-none" />
            </div>
            <div className="flex items-center gap-2 mt-6">
              <input type="checkbox" checked={weightBased} onChange={(e) => setWeightBased(e.target.checked)} className="accent-primary" />
              <span className="text-xs text-muted-foreground flex items-center gap-1"><Package className="h-3 w-3" /> محاسبه هزینه بر اساس وزن</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleSubmit} className="clay-button px-4 py-2 text-sm font-semibold">{editId ? "ذخیره" : "ایجاد"}</button>
            <button onClick={resetForm} className="clay-button px-4 py-2 text-sm bg-muted text-foreground">انصراف</button>
          </div>
        </div>
      )}

      <div className="clay-card overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/50">
            <th className="p-3 text-right text-xs font-medium text-muted-foreground">نام</th>
            <th className="p-3 text-right text-xs font-medium text-muted-foreground">هزینه</th>
            <th className="p-3 text-center text-xs font-medium text-muted-foreground">وضعیت</th>
            <th className="p-3 text-center text-xs font-medium text-muted-foreground">عملیات</th>
          </tr></thead>
          <tbody>
            {(!methods || methods.length === 0) ? (
              <tr><td colSpan={4} className="p-8 text-center text-muted-foreground text-xs">روش ارسالی تعریف نشده.</td></tr>
            ) : methods.map((m: any) => (
              <tr key={m._id} className="border-b hover:bg-muted/30 transition-colors">
                <td className="p-3 font-medium text-xs">
                  <span>{m.nameFa || m.name}</span>
                  <span className="text-[10px] text-muted-foreground block">{shippingTypes.find((t) => t.value === m.type)?.label || m.type}</span>
                </td>
                <td className="p-3 text-xs">
                  <div>{m.cost === 0 ? "رایگان" : `${m.cost.toLocaleString("fa-IR")} تومان`}</div>
                  {m.regions && m.regions.length > 0 && (
                    <div className="text-[9px] text-muted-foreground mt-0.5">📍 {m.regions.slice(0, 3).join(", ")}{m.regions.length > 3 ? ` +${m.regions.length - 3}` : ""}</div>
                  )}
                </td>
                <td className="p-3 text-center">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${m.isActive ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
                    {m.isActive ? "فعال" : "غیرفعال"}
                  </span>
                </td>
                <td className="p-3 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button onClick={() => { setEditId(m._id); setName(m.name); setCost(m.cost); setShowForm(true); }} className="p-1.5 rounded-lg hover:bg-muted"><Edit3 className="h-3.5 w-3.5 text-muted-foreground" /></button>
                    <button onClick={async () => { if (await confirmDialog({ title: "حذف روش ارسال", message: "آیا از حذف این روش ارسال اطمینان دارید؟", variant: "danger" })) { await removeMethod({ shippingId: m._id }); toast.success("حذف شد."); } }} className="p-1.5 rounded-lg hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5 text-rose-500" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
