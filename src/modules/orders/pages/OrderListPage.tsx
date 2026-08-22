import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { ORDER_STATUSES } from "@/config/constants";
import { toast } from "sonner";

export default function OrderListPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" || user?.role === "manager";
  const orders = useQuery(isAdmin ? api.orders.list : api.orders.listByUser);
  const updateStatus = useMutation(api.orders.updateStatus);

  const handleStatusChange = async (orderId: string, status: string) => {
    try {
      await updateStatus({ orderId: orderId as any, status: status as any });
      toast.success("وضعیت سفارش بروزرسانی شد");
    } catch {
      toast.error("خطا در بروزرسانی");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">سفارشات</h1>
        <p className="text-sm text-muted-foreground">مدیریت و مشاهده سفارشات</p>
      </div>

      {!orders || orders.length === 0 ? (
        <div className="clay-card p-12 text-center">
          <p className="text-muted-foreground">هنوز سفارشی ثبت نشده</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order, i) => (
            <motion.div
              key={order._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="clay-card p-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-4">
                  <div className="clay-icon flex h-10 w-10 items-center justify-center bg-primary/10 text-primary">
                    <ExternalLink className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{order.orderNumber}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString("fa-IR")} · {order.items.length} محصول
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-lg font-bold">{order.total.toLocaleString("fa-IR")} ت</span>
                  <span className={`clay-badge px-3 py-1 text-xs font-medium ${
                    order.status === "delivered" ? "bg-green-100 text-green-700" :
                    order.status === "cancelled" ? "bg-red-100 text-red-700" :
                    order.status === "paid" ? "bg-blue-100 text-blue-700" :
                    "bg-yellow-100 text-yellow-700"
                  }`}>
                    {ORDER_STATUSES.find((s) => s.value === order.status)?.label || order.status}
                  </span>
                  {isAdmin && (
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      className="clay-input px-2 py-1 text-xs outline-none"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
