import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Package, Users, ShoppingCart, DollarSign } from "lucide-react";

function MetricCard({ icon: Icon, title, value, color }: { icon: any; title: string; value: string | number; color: string }) {
  return (
    <div className="clay-card p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-xl font-bold mt-1">{value}</p>
        </div>
        <div className={`clay-icon flex h-10 w-10 items-center justify-center ${color}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const productStats = useQuery(api.products.getStats);
  const orderStats = useQuery(api.orders.getStats);
  const userCount = useQuery(api.users.getUserCount);
  const products = useQuery(api.products.listActive);

  const topProducts = products
    ?.sort((a, b) => b.views - a.views)
    .slice(0, 5) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">گزارش‌ها</h1>
        <p className="text-sm text-muted-foreground">تحلیل و آمار فروشگاه</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard icon={Package} title="کل محصولات" value={productStats?.total ?? 0} color="bg-primary/10 text-primary" />
        <MetricCard icon={ShoppingCart} title="کل سفارشات" value={orderStats?.totalOrders ?? 0} color="bg-accent/30 text-accent-foreground" />
        <MetricCard icon={DollarSign} title="درآمد کل" value={`${(orderStats?.totalRevenue ?? 0).toLocaleString("fa-IR")} ت`} color="bg-green-500/10 text-green-600" />
        <MetricCard icon={Users} title="کاربران" value={userCount ?? 0} color="bg-blue-500/10 text-blue-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="clay-card p-5">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            پربازدیدترین محصولات
          </h3>
          {topProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">داده‌ای موجود نیست</p>
          ) : (
            <div className="space-y-3">
              {topProducts.map((p, i) => (
                <div key={p._id} className="clay-surface p-3 flex items-center gap-3">
                  <span className="clay-badge bg-primary/10 text-primary text-sm font-bold h-7 w-7 flex items-center justify-center">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.price.toLocaleString("fa-IR")} ت</p>
                  </div>
                  <span className="text-sm text-muted-foreground">{p.views} بازدید</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Order Status */}
        <div className="clay-card p-5">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" />
            وضعیت سفارشات
          </h3>
          <div className="space-y-3">
            {[
              { label: "در انتظار", count: orderStats?.pendingOrders ?? 0, color: "bg-yellow-500", width: "20%" },
              { label: "تحویل شده", count: orderStats?.deliveredOrders ?? 0, color: "bg-green-500", width: "40%" },
            ].map((item, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{item.label}</span>
                  <span className="font-medium">{item.count}</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: item.width }}
                    transition={{ delay: 0.5 + i * 0.2 }}
                    className={`h-full ${item.color} rounded-full`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Inventory Alert */}
      {productStats && productStats.lowStock > 0 && (
        <div className="clay-card p-5 border border-yellow-300">
          <h3 className="font-semibold text-yellow-700 mb-2">⚠️ هشدار موجودی</h3>
          <p className="text-sm text-muted-foreground">{productStats.lowStock} محصول موجودی کمی دارند</p>
        </div>
      )}
    </div>
  );
}
