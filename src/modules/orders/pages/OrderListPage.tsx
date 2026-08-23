import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { useState, useMemo } from "react";
import { Search, ChevronLeft, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown, Eye, Truck, Package, Check, X, Printer, RotateCcw, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { formatJalaliDate } from "@/lib/jalali";
import { ORDER_STATUSES } from "@/config/constants";
import { useConfirm } from "@/components/ui/ConfirmDialog";

const PAGE_SIZE = 15;

type SortKey = "orderNumber" | "total" | "createdAt" | "status";

export default function OrderListPage() {
  const orders = useQuery(api.orders.list);
  const updateStatus = useMutation(api.orders.updateStatus);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const confirmDialog = useConfirm();

  const filtered = useMemo(() => {
    let list = orders || [];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((o: any) => o.orderNumber.toLowerCase().includes(q) || o.address?.toLowerCase().includes(q));
    }
    if (statusFilter) {
      list = list.filter((o: any) => o.status === statusFilter);
    }
    list.sort((a: any, b: any) => {
      let cmp = 0;
      switch (sortKey) {
        case "orderNumber": cmp = a.orderNumber.localeCompare(b.orderNumber); break;
        case "total": cmp = a.total - b.total; break;
        case "createdAt": cmp = a.createdAt - b.createdAt; break;
        case "status": cmp = a.status.localeCompare(b.status); break;
      }
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [orders, search, sortKey, sortAsc, statusFilter]);

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ArrowUpDown className="h-3 w-3 opacity-30" />;
    return sortAsc ? <ArrowUp className="h-3 w-3 text-primary" /> : <ArrowDown className="h-3 w-3 text-primary" />;
  };

  const handleStatusChange = async (orderId: string, status: string) => {
    try {
      await updateStatus({ orderId: orderId as any, status: status as any });
      toast.success("وضعیت سفارش تغییر کرد.");
    } catch { toast.error("خطا در تغییر وضعیت."); }
  };

  const statusMap: Record<string, { label: string; color: string }> = {
    pending: { label: "در انتظار", color: "bg-amber-100 text-amber-700" },
    paid: { label: "پرداخت شده", color: "bg-sky-100 text-sky-700" },
    processing: { label: "در حال پردازش", color: "bg-violet-100 text-violet-700" },
    shipped: { label: "ارسال شده", color: "bg-indigo-100 text-indigo-700" },
    delivered: { label: "تحویل شده", color: "bg-emerald-100 text-emerald-700" },
    cancelled: { label: "لغو شده", color: "bg-rose-100 text-rose-700" },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">سفارشات</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{filtered.length} سفارش ثبت شده</p>
      </div>

      <div className="clay-card p-3 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="جستجوی شماره سفارش یا آدرس..." className="clay-input w-full h-10 pl-9 pr-3 text-sm outline-none" />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="clay-input h-10 px-3 text-sm outline-none">
          <option value="">همه وضعیت‌ها</option>
          {ORDER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      <div className="clay-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="p-3 text-right text-xs font-medium text-muted-foreground cursor-pointer hover:text-foreground select-none" onClick={() => handleSort("orderNumber")}>
                  <span className="inline-flex items-center gap-1">شماره <SortIcon col="orderNumber" /></span>
                </th>
                <th className="p-3 text-right text-xs font-medium text-muted-foreground cursor-pointer hover:text-foreground select-none" onClick={() => handleSort("total")}>
                  <span className="inline-flex items-center gap-1">مبلغ <SortIcon col="total" /></span>
                </th>
                <th className="p-3 text-right text-xs font-medium text-muted-foreground cursor-pointer hover:text-foreground select-none" onClick={() => handleSort("createdAt")}>
                  <span className="inline-flex items-center gap-1">تاریخ <SortIcon col="createdAt" /></span>
                </th>
                <th className="p-3 text-center text-xs font-medium text-muted-foreground cursor-pointer hover:text-foreground select-none" onClick={() => handleSort("status")}>
                  <span className="inline-flex items-center gap-1 justify-center">وضعیت <SortIcon col="status" /></span>
                </th>
                <th className="p-3 text-center text-xs font-medium text-muted-foreground">تغییر وضعیت</th>
                <th className="p-3 text-center text-xs font-medium text-muted-foreground">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center text-muted-foreground text-xs">سفارشی یافت نشد.</td></tr>
              ) : paginated.map((o: any) => (
                <tr key={o._id} className="border-b hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-mono text-xs font-medium">{o.orderNumber}</td>
                  <td className="p-3 text-xs font-bold">{o.total.toLocaleString("fa-IR")} تومان</td>
                  <td className="p-3 text-xs text-muted-foreground">{formatJalaliDate(o.createdAt)}</td>
                  <td className="p-3 text-center">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${statusMap[o.status]?.color || "bg-gray-100 text-gray-500"}`}>
                      {statusMap[o.status]?.label || o.status}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <select
                      value={o.status}
                      onChange={(e) => handleStatusChange(o._id, e.target.value)}
                      className="clay-input px-2 py-1 text-[10px] outline-none"
                    >
                      {ORDER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </td>
                  <td className="p-3 text-center">
                    <button onClick={() => setSelectedOrder(o)} className="p-1.5 rounded-lg hover:bg-muted transition-colors" title="جزئیات سفارش">
                      <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground py-2">
          <span>صفحه {page} از {totalPages} — مجموع {filtered.length} رکورد</span>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(1)} disabled={page <= 1} className="px-2 py-1 rounded-lg hover:bg-muted disabled:opacity-30 text-xs">اول</button>
            <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page <= 1} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const start = Math.max(1, Math.min(page - 2, totalPages - 4));
              const p = start + i;
              if (p > totalPages) return null;
              return <button key={p} onClick={() => setPage(p)} className={`w-7 h-7 rounded-lg text-xs font-medium ${p === page ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>{p}</button>;
            })}
            <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page >= totalPages} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={() => setPage(totalPages)} disabled={page >= totalPages} className="px-2 py-1 rounded-lg hover:bg-muted disabled:opacity-30 text-xs">آخر</button>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedOrder(null)}>
          <div className="bg-background rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm">جزئیات سفارش</h3>
              <div className="flex items-center gap-2">
                <Link to={`/dashboard/orders/${selectedOrder._id}/invoice`} target="_blank" className="clay-button px-3 py-1.5 text-xs flex items-center gap-1">
                  <Printer className="h-3 w-3" /> چاپ فاکتور
                </Link>
                <button onClick={() => setSelectedOrder(null)} className="text-muted-foreground hover:text-foreground text-xs">بستن ✕</button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-muted-foreground">شماره سفارش:</span>
                <p className="font-mono font-bold">{selectedOrder.orderNumber}</p>
              </div>
              <div>
                <span className="text-muted-foreground">تاریخ ثبت:</span>
                <p>{formatJalaliDate(selectedOrder.createdAt)}</p>
              </div>
              <div>
                <span className="text-muted-foreground">وضعیت:</span>
                <p><span className={`text-[10px] px-2 py-0.5 rounded-full ${statusMap[selectedOrder.status]?.color || ""}`}>{statusMap[selectedOrder.status]?.label || selectedOrder.status}</span></p>
              </div>
              <div>
                <span className="text-muted-foreground">مبلغ کل:</span>
                <p className="font-bold">{selectedOrder.total.toLocaleString("fa-IR")} تومان</p>
              </div>
              <div className="col-span-2">
                <span className="text-muted-foreground">آدرس ارسال:</span>
                <p>{selectedOrder.address}</p>
              </div>
              {selectedOrder.postalCode && (
                <div>
                  <span className="text-muted-foreground">کد پستی:</span>
                  <p dir="ltr">{selectedOrder.postalCode}</p>
                </div>
              )}
              {selectedOrder.notes && (
                <div className="col-span-2">
                  <span className="text-muted-foreground">یادداشت:</span>
                  <p>{selectedOrder.notes}</p>
                </div>
              )}
            </div>

            <div>
              <h4 className="font-semibold text-xs mb-2">اقلام سفارش</h4>
              <div className="space-y-2">
                {(selectedOrder.items || []).map((item: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-muted/30 rounded-xl text-xs">
                    <div className="flex items-center gap-2">
                      <Package className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="font-medium">{item.name}</span>
                      <span className="text-muted-foreground">× {item.quantity}</span>
                    </div>
                    <span className="font-bold">{(item.total || item.price * item.quantity).toLocaleString("fa-IR")} ت</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t pt-3 space-y-1 text-xs">
              <div className="flex justify-between"><span className="text-muted-foreground">جمع کل:</span><span>{selectedOrder.subtotal?.toLocaleString("fa-IR")} تومان</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">مالیات:</span><span>{selectedOrder.tax?.toLocaleString("fa-IR")} تومان</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">ارسال:</span><span>{selectedOrder.shippingCost?.toLocaleString("fa-IR") || "رایگان"} تومان</span></div>
              {selectedOrder.discount > 0 && <div className="flex justify-between text-rose-600"><span>تخفیف:</span><span>-{selectedOrder.discount.toLocaleString("fa-IR")} تومان</span></div>}
              <div className="flex justify-between font-bold border-t pt-1"><span>مبلغ نهایی:</span><span>{selectedOrder.total.toLocaleString("fa-IR")} تومان</span></div>
            </div>

            {/* دکمه بازپرداخت */}
            {selectedOrder.paymentStatus === "paid" && selectedOrder.status !== "cancelled" && (
              <div className="border-t pt-3">
                <button
                  onClick={async () => {
                    if (!await confirmDialog({ title: "بازپرداخت سفارش", message: `آیا از بازپرداخت سفارش ${selectedOrder.orderNumber} به مبلغ ${selectedOrder.total.toLocaleString("fa-IR")} تومان اطمینان دارید؟`, variant: "danger" })) return;
                    try {
                      // Update status to cancelled
                      await updateStatus({ orderId: selectedOrder._id, status: "cancelled" });
                      toast.success("بازپرداخت با موفقیت ثبت شد.");
                      setSelectedOrder(null);
                    } catch (err: any) {
                      toast.error(err.message || "خطا در بازپرداخت.");
                    }
                  }}
                  className="clay-button w-full py-2 text-xs font-semibold flex items-center justify-center gap-2 bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> بازپرداخت (Refund)
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
