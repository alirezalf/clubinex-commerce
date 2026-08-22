import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Package, ShoppingCart, Users, DollarSign, TrendingUp, Eye } from "lucide-react";
import { Link } from "react-router";

function StatCard({ icon: Icon, title, value, color, delay }: {
  icon: any;
  title: string;
  value: string | number;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="clay-card p-5"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-1">{title}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
        <div className={`clay-icon flex h-12 w-12 items-center justify-center ${color}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </motion.div>
  );
}

function RecentOrders() {
  const orders = useQuery(api.orders.list);
  const recent = orders?.slice(0, 5) ?? [];

  return (
    <div className="clay-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">آخرین سفارشات</h3>
        <Link to="/dashboard/orders" className="text-xs text-primary hover:underline">
          مشاهده همه
        </Link>
      </div>
      {recent.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-6">هنوز سفارشی ثبت نشده</p>
      ) : (
        <div className="space-y-3">
          {recent.map((order) => (
            <div key={order._id} className="clay-surface p-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{order.orderNumber}</p>
                <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString("fa-IR")}</p>
              </div>
              <div className="text-left">
                <p className="text-sm font-bold">{order.total.toLocaleString("fa-IR")} ت</p>
                <span className={`text-xs ${order.status === "delivered" ? "text-green-600" : order.status === "cancelled" ? "text-red-600" : "text-yellow-600"}`}>
                  {order.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TopProducts() {
  const products = useQuery(api.products.listActive);
  const topProducts = products
    ?.sort((a, b) => b.views - a.views)
    .slice(0, 5) ?? [];

  return (
    <div className="clay-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">پربازدیدترین محصولات</h3>
        <Link to="/dashboard/products" className="text-xs text-primary hover:underline">
          مشاهده همه
        </Link>
      </div>
      {topProducts.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-6">هنوز محصولی اضافه نشده</p>
      ) : (
        <div className="space-y-3">
          {topProducts.map((product) => (
            <div key={product._id} className="clay-surface p-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="clay-icon h-10 w-10 flex items-center justify-center bg-muted text-sm">
                  📦
                </div>
                <div>
                  <p className="text-sm font-medium">{product.name}</p>
                  <p className="text-xs text-muted-foreground">{product.price.toLocaleString("fa-IR")} ت</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Eye className="h-3 w-3" /> {product.views}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function QuickActions() {
  const actions = [
    { label: "افزودن محصول", path: "/dashboard/products/new", icon: Package },
    { label: "مدیریت سفارشات", path: "/dashboard/orders", icon: ShoppingCart },
    { label: "مدیریت کاربران", path: "/dashboard/users", icon: Users },
    { label: "تخفیف جدید", path: "/dashboard/discounts/new", icon: DollarSign },
  ];

  return (
    <div className="clay-card p-5">
      <h3 className="font-semibold mb-4">دسترسی سریع</h3>
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action) => (
          <Link
            key={action.path}
            to={action.path}
            className="clay-surface p-4 flex items-center gap-3 hover:scale-[1.02] transition-transform"
          >
            <action.icon className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium">{action.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const productStats = useQuery(api.products.getStats);
  const orderStats = useQuery(api.orders.getStats);
  const userCount = useQuery(api.users.getUserCount);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">داشبورد</h1>
        <p className="text-sm text-muted-foreground">خوش آمدید! نمای کلی فروشگاه</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Package}
          title="محصولات"
          value={productStats?.total ?? 0}
          color="bg-primary/10 text-primary"
          delay={0}
        />
        <StatCard
          icon={ShoppingCart}
          title="سفارشات"
          value={orderStats?.totalOrders ?? 0}
          color="bg-accent/30 text-accent-foreground"
          delay={0.1}
        />
        <StatCard
          icon={Users}
          title="کاربران"
          value={userCount ?? 0}
          color="bg-green-500/10 text-green-600"
          delay={0.2}
        />
        <StatCard
          icon={DollarSign}
          title="درآمد کل"
          value={`${(orderStats?.totalRevenue ?? 0).toLocaleString("fa-IR")} ت`}
          color="bg-yellow-500/10 text-yellow-600"
          delay={0.3}
        />
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentOrders />
        <TopProducts />
      </div>

      <QuickActions />
    </div>
  );
}
