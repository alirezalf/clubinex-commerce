import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { Plus, Calendar } from "lucide-react";
import { toast } from "sonner";
import { JalaliDatePicker } from "@/modules/shared/ui/JalaliDatePicker";
import { formatJalaliDate } from "@/lib/jalali";

export default function BookingListPage() {
  const bookings = useQuery(api.bookings.list);
  const createBooking = useMutation(api.bookings.create);
  const [showForm, setShowForm] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [description, setDescription] = useState("");
  const [name, setName] = useState("");
  const [service, setService] = useState("consultation");

  const handleCreate = async () => {
    if (!date || !time) { toast.error("لطفاً تاریخ و ساعت را انتخاب کنید."); return; }
    try {
      const dateTs = date ? new Date(date).getTime() : Date.now();
      await createBooking({ service, date: dateTs, time, description, customerName: name });
      toast.success("نوبت رزرو شد.");
      setShowForm(false); setDate(""); setTime(""); setDescription(""); setName("");
    } catch { toast.error("خطا در رزرو."); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">نوبت‌دهی و رزرو</h1>
        <p className="text-sm text-muted-foreground mt-0.5">رزرو زمان برای ملاقات، مشاوره یا خدمات</p>
        <p className="text-xs text-muted-foreground mt-1">💡 از طریق این بخش می‌توانید برای ملاقات حضوری، مشاوره تلفنی یا هر نوع خدمات زمان‌بندی‌شده، نوبت رزرو کنید. تاریخ و ساعت مورد نظر را انتخاب کنید و در صورت نیاز توضیحات اضافه کنید.</p>
      </div>

      <button onClick={() => setShowForm(!showForm)} className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
        <Plus className="h-4 w-4" /> {showForm ? "بستن فرم" : "رزرو جدید"}
      </button>

      {showForm && (
        <div className="clay-card p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">نام مراجعه‌کننده</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="نام کامل" className="clay-input w-full p-3 text-sm outline-none" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">نوع خدمت</label>
              <select value={service} onChange={(e) => setService(e.target.value)} className="clay-input w-full p-3 text-sm outline-none">
                <option value="consultation">مشاوره</option>
                <option value="meeting">ملاقات حضوری</option>
                <option value="phone">مشاوره تلفنی</option>
                <option value="service">خدمات فنی</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">تاریخ رزرو</label>
              <JalaliDatePicker label="" value={date} onChange={setDate} />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">ساعت رزرو</label>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" />
              {time && <p className="text-[11px] text-muted-foreground mt-1">ساعت انتخابی: {time}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-muted-foreground mb-1 block">توضیحات (اختیاری)</label>
              <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="موضوع ملاقات..." className="clay-input w-full p-3 text-sm outline-none" />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleCreate} className="clay-button px-4 py-2 text-sm font-semibold">ثبت رزرو</button>
            <button onClick={() => setShowForm(false)} className="clay-button px-4 py-2 text-sm bg-muted text-foreground">انصراف</button>
          </div>
        </div>
      )}

      {!bookings || bookings.length === 0 ? (
        <div className="clay-card p-12 text-center">
          <Calendar className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">هنوز رزروی ثبت نشده است.</p>
        </div>
      ) : (
        <div className="clay-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="p-3 text-right text-xs font-medium text-muted-foreground">تاریخ</th>
                <th className="p-3 text-right text-xs font-medium text-muted-foreground">ساعت</th>
                <th className="p-3 text-right text-xs font-medium text-muted-foreground">نام</th>
                <th className="p-3 text-right text-xs font-medium text-muted-foreground">توضیحات</th>
                <th className="p-3 text-center text-xs font-medium text-muted-foreground">وضعیت</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b: any) => (
                <tr key={b._id} className="border-b hover:bg-muted/30 transition-colors">
                  <td className="p-3 text-xs">{formatJalaliDate(b.date)}</td>
                  <td className="p-3 text-xs font-mono">{b.time || "—"}</td>
                  <td className="p-3 text-xs font-medium">{b.customerName || "—"}</td>
                  <td className="p-3 text-xs text-muted-foreground max-w-[200px] truncate">{b.description || b.notes || "—"}</td>
                  <td className="p-3 text-center">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                      b.status === "confirmed" ? "bg-emerald-100 text-emerald-700" :
                      b.status === "cancelled" ? "bg-rose-100 text-rose-700" :
                      "bg-amber-100 text-amber-700"
                    }`}>
                      {b.status === "confirmed" ? "تأیید شده" : b.status === "cancelled" ? "لغو شده" : "در انتظار"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
