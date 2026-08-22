import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Bell, BellOff, CheckCheck } from "lucide-react";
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
          <h1 className="text-2xl font-bold">اعلانات</h1>
          <p className="text-sm text-muted-foreground">{unread.length} اعلان خوانده‌نشده</p>
        </div>
        {unread.length > 0 && (
          <button
            onClick={() => {
              markAllAsRead();
              toast.success("همه خوانده شد");
            }}
            className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold"
          >
            <CheckCheck className="h-4 w-4" />
            همه خوانده شد
          </button>
        )}
      </div>

      {!notifications || notifications.length === 0 ? (
        <div className="clay-card p-12 text-center">
          <Bell className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">اعلانی وجود ندارد</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n, i) => (
            <motion.div
              key={n._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className={`clay-card p-4 flex items-start gap-3 ${!n.isRead ? "bg-primary/5" : ""}`}
            >
              <div className={`clay-icon flex h-8 w-8 items-center justify-center shrink-0 ${
                n.type === "order" ? "bg-blue-100 text-blue-600" :
                n.type === "payment" ? "bg-green-100 text-green-600" :
                n.type === "system" ? "bg-gray-100 text-gray-600" :
                "bg-primary/10 text-primary"
              }`}>
                <Bell className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{n.title}</p>
                <p className="text-sm text-muted-foreground mt-0.5">{n.message}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(n.createdAt).toLocaleString("fa-IR")}
                </p>
              </div>
              {!n.isRead && (
                <button
                  onClick={() => markAsRead({ notificationId: n._id })}
                  className="clay-icon flex h-7 w-7 items-center justify-center bg-primary/10 text-primary shrink-0"
                >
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
