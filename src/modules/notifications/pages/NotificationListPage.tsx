import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { Bell, Plus, Check, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function NotificationListPage() {
  const notifications = useQuery(api.notifications.list);
  const markAsRead = useMutation(api.notifications.markAsRead);
  const markAllAsRead = useMutation(api.notifications.markAllAsRead);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">اعلان‌ها</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{notifications?.length || 0} اعلان</p>
        </div>
        <button onClick={() => markAllAsRead()} className="clay-button flex items-center gap-2 px-4 py-2 text-sm">
          <Check className="h-4 w-4" /> همه خوانده شد
        </button>
      </div>

      {!notifications || notifications.length === 0 ? (
        <div className="clay-card p-12 text-center">
          <Bell className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">اعلانی وجود ندارد.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n: any) => (
            <div key={n._id} className={`clay-card p-4 flex items-center gap-4 ${!n.isRead ? "border-primary/30" : ""}`}>
              <Bell className={`h-5 w-5 shrink-0 ${!n.isRead ? "text-primary" : "text-muted-foreground/50"}`} />
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold ${!n.isRead ? "" : "text-muted-foreground"}`}>{n.title}</p>
                <p className="text-xs text-muted-foreground truncate">{n.message}</p>
              </div>
              <span className="text-[10px] text-muted-foreground shrink-0">{new Date(n.createdAt).toLocaleDateString("fa-IR")}</span>
              {!n.isRead && (
                <button onClick={() => markAsRead({ notificationId: n._id })} className="clay-icon h-8 w-8 flex items-center justify-center bg-muted rounded-lg">
                  <Check className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
