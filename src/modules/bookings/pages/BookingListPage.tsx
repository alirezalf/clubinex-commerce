import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Plus, Calendar, Trash2, CheckCircle, XCircle, Clock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { formatJalaliDate } from "@/lib/jalali";

const BOOKING_SERVICES = ["مشاوره خرید تلفنی", "خدمات پس از فروش", "تعمیر و سرویس", "آموزش استفاده از محصول"];

export default function BookingListPage() {
  const bookings = useQuery(api.bookings.list);
  const createBooking = useMutation(api.bookings.create);
  const updateStatus = useMutation(api.bookings.updateStatus);
  const removeBooking = useMutation(api.bookings.remove);
  const [showForm, setShowForm] = useState(false);
  const [service, setService] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("09:00");
  const [notes, setNotes] = useState("");

  const handleCreate = async () => {
    if (!service || !date) { toast.error("خدمات و تاریخ را انتخاب کنید."); return; }
    try {
      await createBooking({ service, date: new Date(date).getTime(), time, notes: notes || undefined });
      toast.success("نوبت با موفقیت ثبت شد.");
      setShowForm(false); setService(""); setDate(""); setNotes("");
    } catch { toast.error("خطا در ثبت نوبت."); }
  };

  const statusIcons: Record<string, any> = { pending: Clock, confirmed: CheckCircle, cancelled: XCircle, completed: CheckCircle };
  const statusLabels: Record<string, string> = { pending: "در انتظار", confirmed: "تأیید شده", cancelled: "لغو شده", completed: "انجام شده" };
  const statusColors: Record<string, string> = { pending: "bg-amber-100 text-amber-700", confirmed: "bg-sky-100 text-sky-700", cancelled: "bg-rose-100 text-rose-700", completed: "bg-emerald-100 text-emerald-700" };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">نوبت‌دهی و رزرو</h1>
          <p className="text-sm text-muted-foreground mt-0.5">مدیریت رزروها و نوبت‌های خدماتی</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold"><Plus className="h-4 w-4" /> نوبت جدید</button>
      </div>
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-6 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <select value={service} onChange={(e) => setService(e.target.value)} className="clay-input p-3 text-sm outline-none">
              <option value="">انتخاب خدمت</option>
              {BOOKING_SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <div>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="clay-input p-3 text-sm outline-none w-full" />
              {date && <p className="text-[10px] text-muted-foreground mt-1">{formatJalaliDate(new Date(date).getTime())}</p>}
            </div>
            <select value={time} onChange={(e) => setTime(e.target.value)} className="clay-input p-3 text-sm outline-none">
              {["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00"].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="یادداشت (اختیاری)" className="clay-input p-3 text-sm outline-none" />
          </div>
          <div className="flex gap-2">
            <button onClick={handleCreate} className="clay-button px-4 py-2 text-sm font-semibold">ثبت نوبت</button>
            <button onClick={() => setShowForm(false)} className="clay-button px-4 py-2 text-sm bg-muted text-foreground">انصراف</button>
          </div>
        </motion.div>
      )}
      {!bookings || bookings.length === 0 ? (
        <div className="clay-card p-12 text-center"><Calendar className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" /><p className="text-muted-foreground">هنوز نوبتی ثبت نشده.</p></div>
      ) : (
        <div className="space-y-3">
          {bookings.map((b, i) => {
            const Icon = statusIcons[b.status] || Clock;
            return (
              <motion.div key={b._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="clay-card p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="clay-icon flex h-10 w-10 items-center justify-center bg-primary/10 text-primary"><Calendar className="h-4 w-4" /></div>
                  <div>
                    <p className="font-semibold text-sm">{b.service}</p>
                    <p className="text-[11px] text-muted-foreground">{new Date(b.date).toLocaleDateString("fa-IR")} ساعت {b.time}{b.notes ? ` · ${b.notes}` : ""}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`clay-badge px-3 py-1 text-[11px] font-medium ${statusColors[b.status]}`}>{statusLabels[b.status]}</span>
                  <select value={b.status} onChange={(e) => { updateStatus({ bookingId: b._id, status: e.target.value as any }); toast.success("بروزرسانی شد."); }} className="clay-input px-2 py-1 text-xs outline-none">
                    <option value="pending">در انتظار</option><option value="confirmed">تأیید</option><option value="completed">انجام شده</option><option value="cancelled">لغو</option>
                  </select>
                  <button onClick={() => { removeBooking({ bookingId: b._id }); toast.success("حذف شد."); }} className="text-rose-500 hover:text-rose-700"><Trash2 className="h-4 w-4" /></button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
