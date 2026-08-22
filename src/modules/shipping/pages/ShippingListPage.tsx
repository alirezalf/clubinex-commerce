import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { Truck, Plus, Edit3, Trash2 } from "lucide-react";

export default function ShippingListPage() {
  const methods = useQuery(api.shipping.list);
  const createMethod = useMutation(api.shipping.create);
  const updateMethod = useMutation(api.shipping.update);
  const removeMethod = useMutation(api.shipping.remove);

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [nameFa, setNameFa] = useState("");
  const [cost, setCost] = useState(0);
  const [freeShippingMin, setFreeShippingMin] = useState(0);

  const resetForm = () => { setName(""); setNameFa(""); setCost(0); setFreeShippingMin(0); setEditId(null); setShowForm(false); };

  const handleSubmit = async () => {
    if (!name.trim()) { toast.error("نام را وارد کنید."); return; }
    try {
      if (editId) {
        await updateMethod({ shippingId: editId as any, name, cost, freeShippingMinAmount: freeShippingMin });
        toast.success("ویرایش شد.");
      } else {
        await createMethod({ name, nameFa, type: "post" as any, cost, freeShippingMinAmount: freeShippingMin || undefined });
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
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="نام انگلیسی" className="clay-input p-3 text-sm outline-none" />
            <input value={nameFa} onChange={(e) => setNameFa(e.target.value)} placeholder="نام فارسی" className="clay-input p-3 text-sm outline-none" />
            <input type="number" value={cost || ""} onChange={(e) => setCost(Number(e.target.value))} placeholder="هزینه (تومان)" className="clay-input p-3 text-sm outline-none" />
            <input type="number" value={freeShippingMin || ""} onChange={(e) => setFreeShippingMin(Number(e.target.value))} placeholder="ارسال رایگان از مبلغ" className="clay-input p-3 text-sm outline-none" />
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
                <td className="p-3 font-medium text-xs">{m.nameFa || m.name}</td>
                <td className="p-3 text-xs">{m.cost === 0 ? "رایگان" : `${m.cost.toLocaleString("fa-IR")} تومان`}</td>
                <td className="p-3 text-center">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${m.isActive ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
                    {m.isActive ? "فعال" : "غیرفعال"}
                  </span>
                </td>
                <td className="p-3 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button onClick={() => { setEditId(m._id); setName(m.name); setCost(m.cost); setShowForm(true); }} className="p-1.5 rounded-lg hover:bg-muted"><Edit3 className="h-3.5 w-3.5 text-muted-foreground" /></button>
                    <button onClick={() => { if (confirm("حذف شود؟")) { removeMethod({ shippingId: m._id }); toast.success("حذف شد."); } }} className="p-1.5 rounded-lg hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5 text-rose-500" /></button>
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
