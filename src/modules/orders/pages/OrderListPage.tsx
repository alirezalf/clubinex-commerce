import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useMemo } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";

const PAGE_SIZE = 15;

export default function OrderListPage() {
  const orders = useQuery(api.orders.list);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (!orders) return [];
    if (!search) return orders;
    const q = search.toLowerCase();
    return orders.filter((o: any) => o.orderNumber.toLowerCase().includes(q));
  }, [orders, search]);

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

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
        <p className="text-sm text-muted-foreground mt-0.5">{filtered.length} سفارش</p>
      </div>

      <div className="clay-card p-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="جستجوی شماره سفارش..." className="clay-input w-full h-10 pl-9 pr-3 text-sm outline-none" />
        </div>
      </div>

      <div className="clay-card overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/50">
            <th className="p-3 text-right text-xs font-medium text-muted-foreground">شماره</th>
            <th className="p-3 text-right text-xs font-medium text-muted-foreground">مبلغ</th>
            <th className="p-3 text-right text-xs font-medium text-muted-foreground">تاریخ</th>
            <th className="p-3 text-center text-xs font-medium text-muted-foreground">وضعیت</th>
          </tr></thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr><td colSpan={4} className="p-8 text-center text-muted-foreground text-xs">سفارشی یافت نشد.</td></tr>
            ) : paginated.map((o: any) => (
              <tr key={o._id} className="border-b hover:bg-muted/30 transition-colors">
                <td className="p-3 font-mono text-xs font-medium">{o.orderNumber}</td>
                <td className="p-3 text-xs">{o.total.toLocaleString("fa-IR")} تومان</td>
                <td className="p-3 text-xs text-muted-foreground">{new Date(o.createdAt).toLocaleDateString("fa-IR")}</td>
                <td className="p-3 text-center">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${statusMap[o.status]?.color || "bg-gray-100 text-gray-500"}`}>
                    {statusMap[o.status]?.label || o.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground py-2">
          <span>صفحه {page} از {totalPages} — مجموع {filtered.length} رکورد</span>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page <= 1} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
            <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page >= totalPages} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
          </div>
        </div>
      )}
    </div>
  );
}
