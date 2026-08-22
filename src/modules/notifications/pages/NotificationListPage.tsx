import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";

export default function NotificationListPage() {
  const notifications = useQuery(api.notifications.list);
  const markAsRead = useMutation(api.notifications.markAsRead);
  const markAllAsRead = useMutation(api.notifications.markAllAsRead);
  const unread = notifications?.filter((n) => !n.isRead) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">اعلانات</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{unread.length} اعلان خوانده‌نشده</p>
        </div>
        {unread.length > 0 && (
          <button onClick={() => { markAllAsRead(); toast.success("همه اعلان‌ها به عنوان خوانده‌شده علامت‌گذاری شدند."); }}
            className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
            <CheckCheck className="h-4 w-4" /> خواندن همه
          </button>
        )}
      </div>

      {!notifications || notifications.length === 0 ? (
        <div className="clay-card p-12 text-center">
          <Bell className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">فعلاً اعلانی وجود ندارد.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n, i) => (
            <motion.div key={n._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className={`clay-card p-4 flex items-start gap-3 ${!n.isRead ? "bg-primary/5" : ""}`}>
              <div className={`clay-icon flex h-8 w-8 items-center justify-center shrink-0 ${
                n.type === "order" ? "bg-sky-100 text-sky-600" :
                n.type === "payment" ? "bg-emerald-100 text-emerald-600" :
                n.type === "system" ? "bg-slate-100 text-slate-600" :
                "bg-primary/10 text-primary"
              }`}>
                <Bell className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{n.title}</p>
                <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">{n.message}</p>
                <p className="text-[11px] text-muted-foreground mt-1">{new Date(n.createdAt).toLocaleString("fa-IR")}</p>
              </div>
              {!n.isRead && (
                <button onClick={() => markAsRead({ notificationId: n._id })} className="clay-icon flex h-7 w-7 items-center justify-center bg-primary/10 text-primary shrink-0">
                  <CheckCheck className="h-3 w-3" />
                </button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
