import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import {
  BarChart3, TrendingUp, Package, Users, ShoppingCart, DollarSign, Download, FileText,
  Eye, Calendar, Filter, ChevronDown, Database, Zap,
} from "lucide-react";
import { useState } from "react";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/config/constants";
import { formatJalaliDate } from "@/lib/jalali";
import { DynamicReportBuilder, TABLES } from "@/modules/reports/ui/DynamicReportBuilder";

function MetricCard({ icon: Icon, title, value, color, trend }: { icon: any; title: string; value: string | number; color: string; trend?: string }) {
  return (
    <div className="clay-card p-5 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">{title}</p>
          <p className="text-xl font-bold tracking-tight mt-1">{value}</p>
          {trend && <p className="text-[10px] text-emerald-600 mt-0.5">{trend}</p>}
        </div>
        <div className={`clay-icon flex h-10 w-10 items-center justify-center ${color} rounded-xl`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

function exportToCSV(data: Record<string, any>[], filename: string) {
  if (data.length === 0) return;
  const headers = Object.keys(data[0]);
  const csv = [
    headers.join(","),
    ...data.map((row) =>
      headers.map((h) => `"${String(row[h] ?? "").replace(/"/g, '""')}"`).join(",")
    ),
  ].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.csv`;
  link.click();
}

function exportToExcel(data: Record<string, any>[], filename: string) {
  if (data.length === 0) return;
  const headers = Object.keys(data[0]);
  const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Worksheet ss:Name="${filename}">
    <Table>
      <Row>${headers.map((h) => `<Cell><Data ss:Type="String">${h}</Data></Cell>`).join("")}</Row>
      ${data
        .map(
          (row) =>
            `<Row>${headers
              .map((h) => `<Cell><Data ss:Type="String">${String(row[h] ?? "")}</Data></Cell>`)
              .join("")}</Row>`
        )
        .join("\n      ")}
    </Table>
  </Worksheet>
</Workbook>`;
  const blob = new Blob([xml], { type: "application/vnd.ms-excel" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.xls`;
  link.click();
}

function InvoicePreview({ order }: { order: any }) {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg max-w-2xl mx-auto text-sm" dir="rtl">
      <div className="flex items-center justify-between border-b pb-4 mb-6">
        <div>
          <h2 className="text-lg font-bold">پیش‌فاکتور فروش</h2>
          <p className="text-muted-foreground text-xs">شماره: {order.orderNumber}</p>
        </div>
        <div className="text-left">
          <p className="text-xs text-muted-foreground">تاریخ صدور</p>
          <p className="text-sm font-medium">{formatJalaliDate(order.createdAt)}</p>
        </div>
      </div>

      <table className="w-full mb-6">
        <thead>
          <tr className="border-b text-xs text-muted-foreground">
            <th className="py-2 text-right">#</th>
            <th className="py-2 text-right">محصول</th>
            <th className="py-2 text-center">تعداد</th>
            <th className="py-2 text-center">قیمت واحد</th>
            <th className="py-2 text-left">جمع</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item: any, i: number) => (
            <tr key={i} className="border-b">
              <td className="py-2">{i + 1}</td>
              <td className="py-2 font-medium">{item.name}</td>
              <td className="py-2 text-center">{item.quantity}</td>
              <td className="py-2 text-center">{item.price.toLocaleString("fa-IR")}</td>
              <td className="py-2 text-left font-bold">{item.total.toLocaleString("fa-IR")}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-between">
        <div className="text-xs text-muted-foreground space-y-1">
          <p>آدرس ارسال: {order.address}</p>
          <p>کد پستی: {order.postalCode}</p>
          {order.notes && <p>یادداشت: {order.notes}</p>}
        </div>
        <div className="text-left space-y-1">
          <div className="flex justify-between gap-8 text-xs"><span>جمع کل:</span><span>{order.subtotal?.toLocaleString("fa-IR")} ریال</span></div>
          <div className="flex justify-between gap-8 text-xs"><span>مالیات:</span><span>{order.tax?.toLocaleString("fa-IR")} ریال</span></div>
          <div className="flex justify-between gap-8 text-xs"><span>هزینه ارسال:</span><span>{order.shippingCost?.toLocaleString("fa-IR")} ریال</span></div>
          {order.discount > 0 && <div className="flex justify-between gap-8 text-xs text-rose-600"><span>تخفیف:</span><span>-{order.discount.toLocaleString("fa-IR")} ریال</span></div>}
          <div className="flex justify-between gap-8 text-sm font-bold border-t pt-1 mt-1"><span>مبلغ قابل پرداخت:</span><span>{order.total.toLocaleString("fa-IR")} ریال</span></div>
        </div>
      </div>
    </div>
  );
}

type ReportTab = "overview" | "orders" | "products" | "invoices" | "dynamic";

export default function ReportsPage() {
  const productStats = useQuery(api.products.getStats);
  const orderStats = useQuery(api.orders.getStats);
  const userCount = useQuery(api.users.getUserCount);
  const products = useQuery(api.products.listActive);
  const orders = useQuery(api.orders.list);
  const users = useQuery(api.users.list);
  const discounts = useQuery(api.discounts.list);
  const brands = useQuery(api.brands.list);
  const [activeTab, setActiveTab] = useState<ReportTab>("overview");
  const [invoiceOrder, setInvoiceOrder] = useState<any>(null);
  const [exportType, setExportType] = useState<"csv" | "excel">("excel");
  const [dynamicTable, setDynamicTable] = useState("products");

  const topProducts = products?.sort((a, b) => b.views - a.views).slice(0, 5) ?? [];

  const handleExport = (tab: ReportTab) => {
    let data: Record<string, any>[] = [];
    let filename = "";

    switch (tab) {
      case "orders":
        data = (orders ?? []).map((o) => ({
          "شماره سفارش": o.orderNumber,
          "تاریخ": new Date(o.createdAt).toLocaleDateString("fa-IR"),
          "مبلغ کل": o.total,
          "وضعیت": ORDER_STATUSES.find((s) => s.value === o.status)?.label || o.status,
          "وضعیت پرداخت": PAYMENT_STATUSES.find((s) => s.value === o.paymentStatus)?.label || o.paymentStatus,
          "آدرس": o.address,
        }));
        filename = "گزارش-سفارشات";
        break;
      case "products":
        data = (products ?? []).map((p) => ({
          "نام": p.name,
          "قیمت": p.price,
          "موجودی": p.stock,
          "بازدید": p.views,
          "امتیاز": p.rating,
          "وضعیت": p.isActive ? "فعال" : "غیرفعال",
        }));
        filename = "گزارش-محصولات";
        break;
      default:
        return;
    }

    if (exportType === "csv") exportToCSV(data, filename);
    else exportToExcel(data, filename);
  };

  const tabs: { id: ReportTab; label: string; icon: any }[] = [
    { id: "overview", label: "نمای کلی", icon: BarChart3 },
    { id: "orders", label: "گزارش سفارشات", icon: ShoppingCart },
    { id: "products", label: "گزارش محصولات", icon: Package },
    { id: "invoices", label: "فاکتورها", icon: FileText },
    { id: "dynamic", label: "گزارش پیشرفته", icon: Zap },
  ];

  // Get data for dynamic report
  const dynamicData = (() => {
    switch (dynamicTable) {
      case "products": return (products ?? []).map((p) => ({
        _id: p._id, name: p.name, price: p.price, salePrice: p.salePrice, stock: p.stock,
        views: p.views, rating: p.rating ?? 0, brand: p.brand ?? "", isActive: p.isActive,
        isFeatured: p.isFeatured, createdAt: p.createdAt,
      }));
      case "orders": return (orders ?? []).map((o) => ({
        _id: o._id, orderNumber: o.orderNumber, total: o.total, status: o.status,
        paymentStatus: o.paymentStatus, paymentMethod: o.paymentMethod,
        shippingMethod: o.shippingMethod, address: o.address, createdAt: o.createdAt,
      }));
      case "users": return (users ?? []).map((u) => ({
        _id: u._id, name: u.name ?? "", email: u.email ?? "", phone: u.phone ?? "",
        role: u.role ?? "", isActive: u.isActive ?? true, createdAt: u.createdAt ?? 0,
      }));
      case "discounts": return (discounts ?? []).map((d) => ({
        _id: d._id, code: d.code, type: d.type, value: d.value,
        usedCount: d.usedCount, isActive: d.isActive,
        startDate: d.startDate, endDate: d.endDate,
      }));
      case "brands": return (brands ?? []).map((b) => ({
        _id: b._id, name: b.name, slug: b.slug, isActive: b.isActive, createdAt: b.createdAt,
      }));
      default: return [];
    }
  })();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">گزارش‌ها و تحلیل‌ها</h1>
        <p className="text-sm text-muted-foreground mt-0.5">آمار، تحلیل و گزارش‌گیری فروشگاه Clubinex</p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-xl flex-wrap">
        {tabs.map((tab) => (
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

      {/* ── Overview ── */}
      {activeTab === "overview" && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard icon={Package} title="کل محصولات" value={productStats?.total ?? 0} color="bg-primary/10 text-primary" trend="↑ ۱۲٪ این ماه" />
            <MetricCard icon={ShoppingCart} title="کل سفارشات" value={orderStats?.totalOrders ?? 0} color="bg-amber-500/10 text-amber-600" trend="↑ ۸٪ این ماه" />
            <MetricCard icon={DollarSign} title="درآمد خالص" value={`${(orderStats?.totalRevenue ?? 0).toLocaleString("fa-IR")} ت`} color="bg-emerald-500/10 text-emerald-600" />
            <MetricCard icon={Users} title="تعداد کاربران" value={userCount ?? 0} color="bg-sky-500/10 text-sky-600" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="clay-card p-5">
              <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" /> پربازدیدترین محصولات
              </h3>
              {topProducts.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">هنوز داده‌ای برای نمایش وجود ندارد.</p>
              ) : (
                <div className="space-y-3">
                  {topProducts.map((p, i) => {
                    const maxViews = Math.max(...topProducts.map((tp) => tp.views), 1);
                    const widthPercent = (p.views / maxViews) * 100;
                    return (
                      <div key={p._id}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium truncate max-w-[150px]">{p.name}</span>
                          <span className="text-[11px] text-muted-foreground">{p.views} بازدید</span>
                        </div>
                        <div className="h-3 bg-muted rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${widthPercent}%` }}
                            transition={{ delay: 0.5 + i * 0.15, duration: 0.8 }}
                            className="h-full rounded-full"
                            style={{ background: `linear-gradient(90deg, var(--primary), hsl(var(--primary) / 0.6))` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="clay-card p-5">
              <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-primary" /> وضعیت سفارشات
              </h3>
              <div className="space-y-3">
                {[
                  { label: "در انتظار تأیید", count: orderStats?.pendingOrders ?? 0, color: "bg-amber-500" },
                  { label: "پرداخت شده", count: Math.max((orderStats?.totalOrders ?? 0) - (orderStats?.pendingOrders ?? 0) - (orderStats?.deliveredOrders ?? 0), 0), color: "bg-sky-500" },
                  { label: "تحویل شده", count: orderStats?.deliveredOrders ?? 0, color: "bg-emerald-500" },
                  { label: "لغو شده", count: 0, color: "bg-rose-500" },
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
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.max(widthPercent, 2)}%` }}
                          transition={{ delay: 0.5 + i * 0.2, duration: 0.8 }}
                          className={`h-full ${item.color} rounded-full`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {productStats && productStats.lowStock > 0 && (
            <div className="clay-card p-5 border border-amber-300/50">
              <h3 className="font-semibold text-amber-700 dark:text-amber-400 mb-1">⚠️ هشدار موجودی کم</h3>
              <p className="text-sm text-muted-foreground">{productStats.lowStock} محصول موجودی پایینی دارند و نیاز به تأمین مجدد دارند.</p>
            </div>
          )}
        </>
      )}

      {/* ── Orders Report ── */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">لیست سفارشات</h3>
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
                {(orders ?? []).map((o) => (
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
        </div>
      )}

      {/* ── Products Report ── */}
      {activeTab === "products" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">گزارش محصولات</h3>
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
                {(products ?? []).map((p) => (
                  <tr key={p._id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium text-xs">{p.name}</td>
                    <td className="p-3 text-xs">{p.price.toLocaleString("fa-IR")} ریال</td>
                    <td className="p-3">
                      <span className={`text-xs ${p.stock <= (p.stockAlert ?? 5) ? "text-rose-600 font-bold" : ""}`}>
                        {p.stock}
                      </span>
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
        </div>
      )}

      {/* ── Invoices ── */}
      {activeTab === "invoices" && (
        <div className="space-y-4">
          <h3 className="font-semibold text-sm">فاکتورها و پیش‌فاکتورها</h3>
          <p className="text-xs text-muted-foreground">از بخش سفارشات، روی «پیش‌فاکتور» کلیک کنید تا فاکتور را مشاهده و چاپ کنید.</p>
          {(orders ?? []).filter((o) => o.paymentStatus === "paid").length === 0 ? (
            <div className="clay-card p-12 text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">هنوز سفارش پرداخت شده‌ای وجود ندارد.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {(orders ?? []).filter((o) => o.paymentStatus === "paid").map((o) => (
                <motion.div key={o._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="clay-icon flex h-10 w-10 items-center justify-center bg-emerald-500/10 text-emerald-600 rounded-xl">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-mono font-bold text-sm">{o.orderNumber}</p>
                      <p className="text-[11px] text-muted-foreground">{formatJalaliDate(o.createdAt)} — {o.total.toLocaleString("fa-IR")} ریال</p>
                    </div>
                  </div>
                  <button onClick={() => setInvoiceOrder(o)} className="clay-button flex items-center gap-1 px-3 py-1.5 text-xs">
                    <FileText className="h-3 w-3" /> مشاهده فاکتور
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Dynamic Report ── */}
      {activeTab === "dynamic" && (
        <div className="space-y-4">
          {/* Table Selector */}
          <div className="clay-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Database className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold">انتخاب جدول</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {TABLES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setDynamicTable(t.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    dynamicTable === t.id
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  <span>{t.icon}</span>
                  {t.label}
                  <span className="text-[10px] opacity-70">({t.labelEn})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Report Builder */}
          <DynamicReportBuilder data={dynamicData} tableName={dynamicTable} />
        </div>
      )}

      {/* ── Invoice Modal ── */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setInvoiceOrder(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-background rounded-2xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-semibold text-sm">پیش‌فاکتور فروش</h3>
              <div className="flex items-center gap-2">
                <button onClick={() => window.print()} className="clay-button px-3 py-1.5 text-xs">چاپ</button>
                <button onClick={() => setInvoiceOrder(null)} className="text-muted-foreground hover:text-foreground text-xs">بستن ✕</button>
              </div>
            </div>
            <div className="p-4">
              <InvoicePreview order={invoiceOrder} />
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
