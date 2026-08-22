import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Plus, MessageSquare } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES } from "@/config/constants";

export default function TicketListPage() {
  const tickets = useQuery(api.tickets.list);
  const createTicket = useMutation(api.tickets.create);
  const updateStatus = useMutation(api.tickets.updateStatus);
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("general");
  const [priority, setPriority] = useState("medium");

  const handleCreate = async () => {
    if (!subject || !message) {
      toast.error("موضوع و پیام را وارد کنید");
      return;
    }
    try {
      await createTicket({ subject, message, category: category as any, priority: priority as any });
      toast.success("تیکت ایجاد شد");
      setShowForm(false);
      setSubject("");
      setMessage("");
    } catch {
      toast.error("خطا در ایجاد تیکت");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">تیکت‌های پشتیبانی</h1>
          <p className="text-sm text-muted-foreground">مدیریت درخواست‌های پشتیبانی</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
          <Plus className="h-4 w-4" /> تیکت جدید
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-6 space-y-4">
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="موضوع تیکت"
            className="clay-input w-full p-3 text-sm outline-none"
          />
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="پیام شما..."
            className="clay-input w-full p-3 text-sm outline-none min-h-[100px]"
          />
          <div className="flex gap-3">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="clay-input p-3 text-sm outline-none">
              {TICKET_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="clay-input p-3 text-sm outline-none">
              {TICKET_PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <button onClick={handleCreate} className="clay-button px-4 py-2 text-sm font-semibold">ارسال</button>
            <button onClick={() => setShowForm(false)} className="clay-button px-4 py-2 text-sm bg-muted text-foreground">لغو</button>
          </div>
        </motion.div>
      )}

      {!tickets || tickets.length === 0 ? (
        <div className="clay-card p-12 text-center">
          <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">هنوز تیکتی ایجاد نشده</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((t, i) => (
            <motion.div
              key={t._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="clay-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="clay-icon flex h-10 w-10 items-center justify-center bg-primary/10 text-primary">
                  <MessageSquare className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{t.subject}</p>
                  <p className="text-xs text-muted-foreground">
                    {TICKET_CATEGORIES.find((c) => c.value === t.category)?.label} · {new Date(t.createdAt).toLocaleDateString("fa-IR")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`clay-badge px-3 py-1 text-xs ${
                  t.status === "open" ? "bg-blue-100 text-blue-700" :
                  t.status === "answered" ? "bg-green-100 text-green-700" :
                  t.status === "closed" ? "bg-gray-100 text-gray-700" :
                  "bg-yellow-100 text-yellow-700"
                }`}>
                  {TICKET_STATUSES.find((s) => s.value === t.status)?.label}
                </span>
                <span className={`text-xs font-medium ${TICKET_PRIORITIES.find((p) => p.value === t.priority)?.color}`}>
                  {TICKET_PRIORITIES.find((p) => p.value === t.priority)?.label}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
