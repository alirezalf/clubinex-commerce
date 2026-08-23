import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

import {
  BarChart3, TrendingUp, Package, Users, ShoppingCart, DollarSign, Download, FileText,
  Eye, Calendar, Zap,
} from "lucide-react";
import { useState, useMemo } from "react";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/config/constants";
import { formatJalaliDate } from "@/lib/jalali";
import { JalaliDatePicker } from "@/modules/shared/ui/JalaliDatePicker";
import { DynamicReportBuilder, TABLES } from "@/modules/reports/ui/DynamicReportBuilder";
import { MetricCard } from "@/modules/reports/ui/MetricCard";
import { Pagination } from "@/modules/reports/ui/Pagination";
import { InvoicePreview } from "@/modules/reports/ui/InvoicePreview";
import { exportToCSV, exportToExcel } from "@/modules/reports/utils/export";

const PAGE_SIZE = 15;

type ReportTab = "overview" | "orders" | "products" | "users" | "views" | "invoices" | "dynamic";

const TABS: { id: ReportTab; label: string; icon: any }[] = [
  { id: "overview", label: "نمای کلی", icon: BarChart3 },
  { id: "orders", label: "گزارش سفارشات", icon: ShoppingCart },
  { id: "products", label: "گزارش محصولات", icon: Package },
  { id: "users", label: "گزارش کاربران", icon: Users },
  { id: "views", label: "بازدید محصولات", icon: Eye },
  { id: "invoices", label: "فاکتورها", icon: FileText },
  { id: "dynamic", label: "گزارش پیشرفته", icon: Zap },
];

export default function ReportsPage() {
  const productStats = useQuery(api.products.getStats);
  const orderStats = useQuery(api.orders.getStats);
  const userCount = useQuery(api.users.getUserCount);
  const products = useQuery(api.products.listActive);
  const orders = useQuery(api.orders.list);
  const users = useQuery(api.users.list);
  const discounts = useQuery(api.discounts.list);
  const brands = useQuery(api.brands.list);
  const shipping = useQuery(api.shipping.list);
  const tickets = useQuery(api.tickets.list);

  const [activeTab, setActiveTab] = useState<ReportTab>("overview");
  const [invoiceOrder, setInvoiceOrder] = useState<any>(null);
  const [exportType, setExportType] = useState<"csv" | "excel">("excel");
  const [dynamicTable, setDynamicTable] = useState("products");

  // فیلتر تاریخ
  const [ordersDateFrom, setOrdersDateFrom] = useState("");
  const [ordersDateTo, setOrdersDateTo] = useState("");
  const [productsDateFrom, setProductsDateFrom] = useState("");
  const [productsDateTo, setProductsDateTo] = useState("");

  // صفحه‌بندی
  const [ordersPage, setOrdersPage] = useState(1);
  const [productsPage, setProductsPage] = useState(1);

  // داده‌های فیلتر شده
  const filteredOrders = useMemo(() => {
    let result = orders ?? [];
    if (ordersDateFrom) result = result.filter((o: any) => o.createdAt >= new Date(ordersDateFrom).getTime());
    if (ordersDateTo) result = result.filter((o: any) => o.createdAt <= new Date(ordersDateTo).getTime() + 86400000);
    return result;
  }, [orders, ordersDateFrom, ordersDateTo]);

  const filteredProducts = useMemo(() => {
    let result = products ?? [];
    if (productsDateFrom) result = result.filter((p: any) => p.createdAt >= new Date(productsDateFrom).getTime());
    if (productsDateTo) result = result.filter((p: any) => p.createdAt <= new Date(productsDateTo).getTime() + 86400000);
    return result;
    }, [products, productsDateFrom, productsDateTo]);

  const paginatedOrders = useMemo(() => {
    const start = (ordersPage - 1) * PAGE_SIZE;
    return filteredOrders.slice(start, start + PAGE_SIZE);
  }, [filteredOrders, ordersPage]);

  const paginatedProducts = useMemo(() => {
    const start = (productsPage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, productsPage]);

  const topProducts = products?.sort((a: any, b: any) => b.views - a.views).slice(0, 5) ?? [];

  // خروجی گزارش
  const handleExport = (tab: ReportTab) => {
    let data: Record<string, any>[] = [];
    let filename = "";

    switch (tab) {
      case "orders":
        data = filteredOrders.map((o: any) => ({
          "شماره سفارش": o.orderNumber,
          "تاریخ": formatJalaliDate(o.createdAt),
          "مبلغ کل": o.total,
          "وضعیت": ORDER_STATUSES.find((s) => s.value === o.status)?.label || o.status,
          "وضعیت پرداخت": PAYMENT_STATUSES.find((s) => s.value === o.paymentStatus)?.label || o.paymentStatus,
          "آدرس": o.address,
        }));
        filename = "گزارش-سفارشات";
        break;
      case "products":
        data = filteredProducts.map((p: any) => ({
          "نام": p.name,
          "قیمت": p.price,
          "موجودی": p.stock,
          "بازدید": p.views,
          "امتیاز": p.rating,
          "وضعیت": p.isActive ? "فعال" : "غیرفعال",
        }));
        filename = "گزارش-محصولات";
        break;
      case "users":
        data = (users ?? []).map((u: any) => ({
          "نام": u.name || "—",
          "ایمیل": u.email || "—",
          "تلفن": u.phone || "—",
          "نقش": u.role || "user",
          "وضعیت": u.isActive ? "فعال" : "غیرفعال",
          "تاریخ ثبت‌نام": formatJalaliDate(u.createdAt),
        }));
        filename = "گزارش-کاربران";
        break;
      default:
        return;
    }

    if (exportType === "csv") exportToCSV(data, filename);
    else exportToExcel(data, filename);
  };

  // داده گزارش پیشرفته
  const dynamicData = useMemo(() => {
    switch (dynamicTable) {
      case "products": return (products ?? []).map((p: any) => ({
        _id: p._id, name: p.name, price: p.price, salePrice: p.salePrice, stock: p.stock,
        views: p.views, rating: p.rating ?? 0, brand: p.brand ?? "", isActive: p.isActive,
        isFeatured: p.isFeatured, createdAt: p.createdAt,
      }));
      case "orders": return (orders ?? []).map((o: any) => ({
        _id: o._id, orderNumber: o.orderNumber, total: o.total, status: o.status,
        paymentStatus: o.paymentStatus, paymentMethod: o.paymentMethod ?? "",
        shippingMethod: o.shippingMethod ?? "", address: o.address ?? "", createdAt: o.createdAt,
      }));
      case "users": return (users ?? []).map((u: any) => ({
        _id: u._id, name: u.name ?? "", email: u.email ?? "", phone: u.phone ?? "",
        role: u.role ?? "", isActive: u.isActive ?? true, createdAt: u.createdAt ?? 0,
      }));
      case "discounts": return (discounts ?? []).map((d: any) => ({
        _id: d._id, code: d.code, type: d.type, value: d.value,
        usedCount: d.usedCount ?? 0, isActive: d.isActive, startDate: d.startDate, endDate: d.endDate,
      }));
      case "brands": return (brands ?? []).map((b: any) => ({
        _id: b._id, name: b.name, slug: b.slug, isActive: b.isActive, createdAt: b.createdAt,
      }));
      case "shipping": return (shipping ?? []).map((s: any) => ({
        _id: s._id, name: s.name, nameFa: s.nameFa, type: s.type, cost: s.cost, isActive: s.isActive,
      }));
      case "tickets": return (tickets ?? []).map((t: any) => ({
        _id: t._id, subject: t.subject, category: t.category, priority: t.priority, status: t.status, createdAt: t.createdAt,
      }));
      default: return [];
    }
  }, [dynamicTable, products, orders, users, discounts, brands, shipping, tickets]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">گزارش‌ها و تحلیل‌ها</h1>
        <p className="text-sm text-muted-foreground mt-0.5">آمار، تحلیل و گزارش‌گیری فروشگاه Clubinex</p>
      </div>

      {/* تب‌ها */}
      <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-xl flex-wrap">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
              activeTab === tab.id ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── نمای کلی ── */}
      {activeTab === "overview" && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard icon={Package} title="کل محصولات" value={productStats?.total ?? 0} color="bg-primary/10 text-primary" trend="↑ ۱۲٪ این ماه" />
            <MetricCard icon={ShoppingCart} title="کل سفارشات" value={orderStats?.totalOrders ?? 0} color="bg-amber-500/10 text-amber-600" trend="↑ ۸٪ این ماه" />
            <MetricCard icon={DollarSign} title="درآمد خالص" value={`${(orderStats?.totalRevenue ?? 0).toLocaleString("fa-IR")} ت`} color="bg-emerald-500/10 text-emerald-600" />
            <MetricCard icon={Users} title="تعداد کاربران" value={userCount ?? 0} color="bg-sky-500/10 text-sky-600" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* پربازدیدترین محصولات */}
            <div className="clay-card p-5">
              <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><TrendingUp className="h-4 w-4 text-primary" /> پربازدیدترین محصولات</h3>
              {topProducts.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">هنوز داده‌ای برای نمایش وجود ندارد.</p>
              ) : (
                <div className="space-y-3">
                  {topProducts.map((p: any) => {
                    const maxViews = Math.max(...topProducts.map((tp: any) => tp.views), 1);
                    const widthPercent = (p.views / maxViews) * 100;
                    return (
                      <div key={p._id}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium truncate max-w-[150px]">{p.name}</span>
                          <span className="text-[11px] text-muted-foreground">{p.views} بازدید</span>
                        </div>
                        <div className="h-3 bg-muted rounded-full overflow-hidden">
                          <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${widthPercent}%`, background: "linear-gradient(90deg, var(--primary), hsl(var(--primary) / 0.6))" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* وضعیت سفارشات */}
            <div className="clay-card p-5">
              <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><BarChart3 className="h-4 w-4 text-primary" /> وضعیت سفارشات</h3>
              <div className="space-y-3">
                {[
                  { label: "در انتظار تأیید", count: orderStats?.pendingOrders ?? 0, color: "bg-amber-500" },
                  { label: "پرداخت شده", count: Math.max((orderStats?.totalOrders ?? 0) - (orderStats?.pendingOrders ?? 0) - (orderStats?.deliveredOrders ?? 0), 0), color: "bg-sky-500" },
                  { label: "تحویل شده", count: orderStats?.deliveredOrders ?? 0, color: "bg-emerald-500" },
                ].map((item, i) => {
                  const maxCount = Math.max(orderStats?.totalOrders ?? 1, 1);
                  const widthPercent = (item.count / maxCount) * 100;
                  return (
                    <div key={i}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-xs">{item.label}</span>
                        <span className="text-xs font-medium">{item.count} سفارش</span>
                      </div>
                      <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                        <div className={`h-full ${item.color} rounded-full transition-all duration-1000`} style={{ width: `${Math.max(widthPercent, 2)}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* هشدار موجودی کم */}
          {productStats && productStats.lowStock > 0 && (
            <div className="clay-card p-5 border border-amber-300/50">
              <h3 className="font-semibold text-amber-700 dark:text-amber-400 mb-1">⚠️ هشدار موجودی کم</h3>
              <p className="text-sm text-muted-foreground">{productStats.lowStock} محصول موجودی پایینی دارند و نیاز به تأمین مجدد دارند.</p>
            </div>
          )}
        </>
      )}

      {/* ── گزارش سفارشات ── */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h3 className="font-semibold text-sm">گزارش سفارشات ({filteredOrders.length} سفارش)</h3>
            <div className="flex items-center gap-2">
              <select value={exportType} onChange={(e) => setExportType(e.target.value as any)} className="clay-input px-3 py-1.5 text-xs outline-none">
                <option value="excel">خروجی Excel</option>
                <option value="csv">خروجی CSV</option>
              </select>
              <button onClick={() => handleExport("orders")} className="clay-button flex items-center gap-1 px-3 py-1.5 text-xs">
                <Download className="h-3 w-3" /> خروجی
              </button>
            </div>
          </div>
          <div className="clay-card p-3 flex items-center gap-3">
            <Calendar className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium">فیلتر تاریخ:</span>
            <div className="flex-1"><JalaliDatePicker label="" value={ordersDateFrom} onChange={setOrdersDateFrom} /></div>
            <span className="text-xs text-muted-foreground">تا</span>
            <div className="flex-1"><JalaliDatePicker label="" value={ordersDateTo} onChange={setOrdersDateTo} /></div>
            {(ordersDateFrom || ordersDateTo) && (
              <button onClick={() => { setOrdersDateFrom(""); setOrdersDateTo(""); setOrdersPage(1); }} className="text-[10px] text-muted-foreground hover:text-foreground">پاک کردن</button>
            )}
          </div>
          <div className="clay-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-3 text-right text-xs font-medium text-muted-foreground">شماره سفارش</th>
                  <th className="p-3 text-right text-xs font-medium text-muted-foreground">تاریخ</th>
                  <th className="p-3 text-right text-xs font-medium text-muted-foreground">مبلغ</th>
                  <th className="p-3 text-right text-xs font-medium text-muted-foreground">وضعیت</th>
                  <th className="p-3 text-center text-xs font-medium text-muted-foreground">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {paginatedOrders.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-muted-foreground text-xs">سفارشی یافت نشد.</td></tr>
                ) : paginatedOrders.map((o: any) => (
                  <tr key={o._id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-mono text-xs">{o.orderNumber}</td>
                    <td className="p-3 text-xs">{formatJalaliDate(o.createdAt)}</td>
                    <td className="p-3 font-bold text-xs">{o.total.toLocaleString("fa-IR")} ریال</td>
                    <td className="p-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                        o.status === "delivered" ? "bg-emerald-100 text-emerald-700" :
                        o.status === "cancelled" ? "bg-rose-100 text-rose-700" :
                        "bg-amber-100 text-amber-700"
                      }`}>
                        {ORDER_STATUSES.find((s) => s.value === o.status)?.label || o.status}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <button onClick={() => setInvoiceOrder(o)} className="text-primary hover:underline text-xs">پیش‌فاکتور</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={ordersPage} total={filteredOrders.length} pageSize={PAGE_SIZE} onPage={setOrdersPage} />
        </div>
      )}

      {/* ── گزارش محصولات ── */}
      {activeTab === "products" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h3 className="font-semibold text-sm">گزارش محصولات ({filteredProducts.length} محصول)</h3>
            <div className="flex items-center gap-2">
              <select value={exportType} onChange={(e) => setExportType(e.target.value as any)} className="clay-input px-3 py-1.5 text-xs outline-none">
                <option value="excel">خروجی Excel</option>
                <option value="csv">خروجی CSV</option>
              </select>
              <button onClick={() => handleExport("products")} className="clay-button flex items-center gap-1 px-3 py-1.5 text-xs">
                <Download className="h-3 w-3" /> خروجی
              </button>
            </div>
          </div>
          <div className="clay-card p-3 flex items-center gap-3">
            <Calendar className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium">فیلتر تاریخ:</span>
            <div className="flex-1"><JalaliDatePicker label="" value={productsDateFrom} onChange={setProductsDateFrom} /></div>
            <span className="text-xs text-muted-foreground">تا</span>
            <div className="flex-1"><JalaliDatePicker label="" value={productsDateTo} onChange={setProductsDateTo} /></div>
            {(productsDateFrom || productsDateTo) && (
              <button onClick={() => { setProductsDateFrom(""); setProductsDateTo(""); setProductsPage(1); }} className="text-[10px] text-muted-foreground hover:text-foreground">پاک کردن</button>
            )}
          </div>
          <div className="clay-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-3 text-right text-xs font-medium text-muted-foreground">نام محصول</th>
                  <th className="p-3 text-right text-xs font-medium text-muted-foreground">قیمت</th>
                  <th className="p-3 text-right text-xs font-medium text-muted-foreground">موجودی</th>
                  <th className="p-3 text-right text-xs font-medium text-muted-foreground">بازدید</th>
                  <th className="p-3 text-right text-xs font-medium text-muted-foreground">وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {paginatedProducts.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-muted-foreground text-xs">محصولی یافت نشد.</td></tr>
                ) : paginatedProducts.map((p: any) => (
                  <tr key={p._id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium text-xs">{p.name}</td>
                    <td className="p-3 text-xs">{p.price.toLocaleString("fa-IR")} ریال</td>
                    <td className="p-3">
                      <span className={`text-xs ${p.stock <= (p.stockAlert ?? 5) ? "text-rose-600 font-bold" : ""}`}>{p.stock}</span>
                    </td>
                    <td className="p-3 text-xs flex items-center gap-1"><Eye className="h-3 w-3" /> {p.views}</td>
                    <td className="p-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${p.isActive ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
                        {p.isActive ? "فعال" : "غیرفعال"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={productsPage} total={filteredProducts.length} pageSize={PAGE_SIZE} onPage={setProductsPage} />
        </div>
      )}

      {/* ── گزارش کاربران ── */}
      {activeTab === "users" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h3 className="font-semibold text-sm">گزارش کاربران ({(users ?? []).length} کاربر)</h3>
            <div className="flex items-center gap-2">
              <select value={exportType} onChange={(e) => setExportType(e.target.value as any)} className="clay-input px-3 py-1.5 text-xs outline-none">
                <option value="excel">خروجی Excel</option>
                <option value="csv">خروجی CSV</option>
              </select>
              <button onClick={() => handleExport("users")} className="clay-button flex items-center gap-1 px-3 py-1.5 text-xs">
                <Download className="h-3 w-3" /> خروجی
              </button>
            </div>
          </div>
          <div className="clay-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-3 text-right text-xs font-medium text-muted-foreground">نام</th>
                  <th className="p-3 text-right text-xs font-medium text-muted-foreground">ایمیل</th>
                  <th className="p-3 text-right text-xs font-medium text-muted-foreground">تلفن</th>
                  <th className="p-3 text-right text-xs font-medium text-muted-foreground">نقش</th>
                  <th className="p-3 text-center text-xs font-medium text-muted-foreground">وضعیت</th>
                  <th className="p-3 text-right text-xs font-medium text-muted-foreground">تاریخ ثبت‌نام</th>
                </tr>
              </thead>
              <tbody>
                {(!users || users.length === 0) ? (
                  <tr><td colSpan={6} className="p-8 text-center text-muted-foreground text-xs">کاربری یافت نشد.</td></tr>
                ) : users.map((u: any) => (
                  <tr key={u._id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium text-xs">{u.name || "—"}</td>
                    <td className="p-3 text-xs" dir="ltr">{u.email || "—"}</td>
                    <td className="p-3 text-xs" dir="ltr">{u.phone || "—"}</td>
                    <td className="p-3 text-xs"><span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-[10px] font-medium">{u.role || "user"}</span></td>
                    <td className="p-3 text-center">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${u.isActive ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                        {u.isActive ? "فعال" : "غیرفعال"}
                      </span>
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">{u.createdAt ? formatJalaliDate(u.createdAt) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── بازدید محصولات ── */}
      {activeTab === "views" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h3 className="font-semibold text-sm">گزارش بازدید محصولات ({(products ?? []).length} محصول)</h3>
            <div className="flex items-center gap-2">
              <select value={exportType} onChange={(e) => setExportType(e.target.value as any)} className="clay-input px-3 py-1.5 text-xs outline-none">
                <option value="excel">خروجی Excel</option>
                <option value="csv">خروجی CSV</option>
              </select>
              <button onClick={() => {
                const data = (products ?? []).sort((a: any, b: any) => b.views - a.views).map((p: any) => ({
                  "نام": p.name, "بازدید": p.views, "امتیاز": p.rating ?? 0,
                  "تعداد نظرات": p.reviewCount ?? 0, "قیمت": p.price, "موجودی": p.stock,
                  "وضعیت": p.isActive ? "فعال" : "غیرفعال",
                }));
                if (exportType === "csv") exportToCSV(data, "گزارش-بازدید-محصولات");
                else exportToExcel(data, "گزارش-بازدید-محصولات");
              }} className="clay-button flex items-center gap-1 px-3 py-1.5 text-xs">
                <Download className="h-3 w-3" /> خروجی
              </button>
            </div>
          </div>
          <div className="clay-card p-5">
            <h4 className="font-semibold text-xs mb-3">۱۰ محصول پربازدید</h4>
            {products && products.length > 0 ? (
              <div className="space-y-3">
                {[...products].sort((a: any, b: any) => b.views - a.views).slice(0, 10).map((p: any) => {
                  const maxViews = Math.max(...(products ?? []).map((tp: any) => tp.views), 1);
                  const pct = (p.views / maxViews) * 100;
                  return (
                    <div key={p._id}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium truncate max-w-[200px]">{p.name}</span>
                        <span className="text-muted-foreground flex items-center gap-1"><Eye className="h-3 w-3" />{p.views}</span>
                      </div>
                      <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-6">داده‌ای وجود ندارد.</p>
            )}
          </div>
          <div className="clay-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-3 text-right text-xs font-medium text-muted-foreground">نام محصول</th>
                  <th className="p-3 text-center text-xs font-medium text-muted-foreground">بازدید</th>
                  <th className="p-3 text-center text-xs font-medium text-muted-foreground">امتیاز</th>
                  <th className="p-3 text-center text-xs font-medium text-muted-foreground">نظرات</th>
                  <th className="p-3 text-right text-xs font-medium text-muted-foreground">قیمت</th>
                  <th className="p-3 text-center text-xs font-medium text-muted-foreground">وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {[...products ?? []].sort((a: any, b: any) => b.views - a.views).map((p: any) => (
                  <tr key={p._id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium text-xs">{p.name}</td>
                    <td className="p-3 text-center text-xs flex items-center justify-center gap-1"><Eye className="h-3 w-3" /> {p.views}</td>
                    <td className="p-3 text-center text-xs">{p.rating ? `⭐ ${p.rating}` : "—"}</td>
                    <td className="p-3 text-center text-xs">{p.reviewCount ?? 0}</td>
                    <td className="p-3 text-xs">{p.price.toLocaleString("fa-IR")} ریال</td>
                    <td className="p-3 text-center">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${p.isActive ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>{p.isActive ? "فعال" : "غیرفعال"}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── فاکتورها ── */}
      {activeTab === "invoices" && (
        <div className="space-y-4">
          <h3 className="font-semibold text-sm">فاکتورها و پیش‌فاکتورها</h3>
          <p className="text-xs text-muted-foreground">از بخش سفارشات، روی «پیش‌فاکتور» کلیک کنید تا فاکتور را مشاهده و چاپ کنید.</p>
          {(orders ?? []).filter((o: any) => o.paymentStatus === "paid").length === 0 ? (
            <div className="clay-card p-12 text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">هنوز سفارش پرداخت شده‌ای وجود ندارد.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {(orders ?? []).filter((o: any) => o.paymentStatus === "paid").map((o: any) => (
                <div key={o._id} className="clay-card p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{o.orderNumber}</p>
                    <p className="text-xs text-muted-foreground">{formatJalaliDate(o.createdAt)} — {o.total.toLocaleString("fa-IR")} ریال</p>
                  </div>
                  <button onClick={() => setInvoiceOrder(o)} className="clay-button px-3 py-1.5 text-xs">مشاهده فاکتور</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── گزارش پیشرفته ── */}
      {activeTab === "dynamic" && (
        <DynamicReportBuilder data={dynamicData} tableName={dynamicTable} onTableChange={(id) => setDynamicTable(id)} />
      )}

      {/* ── مودال فاکتور ── */}
      {invoiceOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setInvoiceOrder(null)}>
          <div className="bg-background rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm">پیش‌فاکتور</h3>
              <div className="flex gap-2">
                <button onClick={() => window.print()} className="clay-button px-3 py-1.5 text-xs">چاپ</button>
                <button onClick={() => setInvoiceOrder(null)} className="text-muted-foreground hover:text-foreground text-xs">بستن ✕</button>
              </div>
            </div>
            <InvoicePreview order={invoiceOrder} />
          </div>
        </div>
      )}
    </div>
  );
}
