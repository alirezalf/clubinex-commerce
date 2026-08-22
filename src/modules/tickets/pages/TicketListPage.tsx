import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Plus, MessageSquare } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES } from "@/config/constants";

export default function TicketListPage() {
  const tickets = useQuery(api.tickets.list);
  const createTicket = useMutation(api.tickets.create);
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("general");
  const [priority, setPriority] = useState("medium");

  const handleCreate = async () => {
    if (!subject || !message) { toast.error("لطفاً موضوع و متن پیام را وارد کنید."); return; }
    try {
      await createTicket({ subject, message, category: category as any, priority: priority as any });
      toast.success("تیکت پشتیبانی شما ثبت شد.");
      setShowForm(false); setSubject(""); setMessage("");
    } catch { toast.error("خطا در ارسال تیکت."); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">تیکت‌های پشتیبانی</h1>
        <p className="text-sm text-muted-foreground mt-0.5">ارسال و پیگیری درخواست‌های پشتیبانی — سوالات، مشکلات فنی، مسائل مالی و غیره</p>
        <p className="text-xs text-muted-foreground mt-1">💡 از طریق این بخش می‌توانید مشکلات خود را به تیم پشتیبانی ارسال کنید. هر تیکت شامل موضوع، دسته‌بندی و اولویت است و پاسخ‌ها در همین صفحه نمایش داده می‌شود.</p>
      </div>

      <button onClick={() => setShowForm(!showForm)} className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
        <Plus className="h-4 w-4" /> {showForm ? "بستن فرم" : "تیکت جدید"}
      </button>

      {showForm && (
        <div className="clay-card p-6 space-y-4 transition-all duration-200">
          <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="موضوع تیکت" className="clay-input w-full p-3 text-sm outline-none" />
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="توضیحات مشکل یا سؤال خود را بنویسید..." className="clay-input w-full p-3 text-sm outline-none min-h-[100px]" />
          <div className="flex gap-3 flex-wrap">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">دسته‌بندی</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="clay-input p-3 text-sm outline-none">
                {TICKET_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">اولویت</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className="clay-input p-3 text-sm outline-none">
                {TICKET_PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleCreate} className="clay-button px-4 py-2 text-sm font-semibold">ارسال تیکت</button>
            <button onClick={() => setShowForm(false)} className="clay-button px-4 py-2 text-sm bg-muted text-foreground">انصراف</button>
          </div>
        </div>
      )}

      {!tickets || tickets.length === 0 ? (
        <div className="clay-card p-12 text-center">
          <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">هنوز درخواست پشتیبانی ثبت نشده است.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => (
            <div key={t._id} className="clay-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="clay-icon flex h-10 w-10 items-center justify-center bg-primary/10 text-primary"><MessageSquare className="h-4 w-4" /></div>
                <div>
                  <p className="font-semibold text-sm">{t.subject}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {TICKET_CATEGORIES.find((c) => c.value === t.category)?.label} · {new Date(t.createdAt).toLocaleDateString("fa-IR")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 text-[11px] font-medium rounded-full ${
                  t.status === "open" ? "bg-sky-100 text-sky-700" :
                  t.status === "answered" ? "bg-emerald-100 text-emerald-700" :
                  t.status === "closed" ? "bg-slate-100 text-slate-600" :
                  "bg-amber-100 text-amber-700"
                }`}>
                  {TICKET_STATUSES.find((s) => s.value === t.status)?.label}
                </span>
                <span className={`text-[11px] font-medium ${TICKET_PRIORITIES.find((p) => p.value === t.priority)?.color || ""}`}>
                  {TICKET_PRIORITIES.find((p) => p.value === t.priority)?.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
