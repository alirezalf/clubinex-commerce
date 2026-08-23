import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useMemo } from "react";
import { Star, X, Plus, Scale, ArrowLeft, Package } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router";

/**
 * صفحه مقایسه محصولات در پنل ادمین
 * به کاربر امکان انتخاب چند محصول و مقایسه ویژگی‌های آن‌ها را می‌دهد
 */
export default function AdminComparePage() {
  const products = useQuery(api.products.listActive);
  const categories = useQuery(api.categories.listActive);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const selectedProducts = useMemo(() => {
    if (!products || selectedIds.length === 0) return [];
    return selectedIds.map((id) => products.find((p: any) => p._id === id)).filter(Boolean);
  }, [products, selectedIds]);

  // جمع‌آوری کلیدهای ویژگی از محصولات انتخاب‌شده
  const allFeatureKeys = useMemo(() => {
    const keys = new Map<string, string>();
    for (const p of selectedProducts) {
      if (p?.features) {
        const catFeatures = categories?.find((c: any) => c._id === p.categoryId)?.features || [];
        for (const feat of catFeatures) {
          if ((p.features as any)[feat.key]) {
            keys.set(feat.key, feat.label);
          }
        }
      }
    }
    return keys;
  }, [selectedProducts, categories]);

  const addProduct = (id: string) => {
    if (!selectedIds.includes(id) && selectedIds.length < 4) {
      setSelectedIds((prev) => [...prev, id]);
    }
  };

  const removeProduct = (id: string) => {
    setSelectedIds((prev) => prev.filter((i) => i !== id));
  };

  const availableProducts = useMemo(() => {
    if (!products) return [];
    return products.filter((p: any) => !selectedIds.includes(p._id));
  }, [products, selectedIds]);

  return (
    <div className="space-y-6">
      {/* هدر */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">مقایسه محصولات</h1>
          <p className="text-sm text-muted-foreground mt-1">حداکثر ۴ محصول برای مقایسه انتخاب کنید</p>
        </div>
        <Link to="/dashboard/products" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> بازگشت به محصولات
        </Link>
      </div>

      {/* انتخاب محصول */}
      {selectedIds.length < 4 && (
        <div className="rounded-xl border bg-card p-4">
          <h3 className="text-sm font-semibold mb-3">انتخاب محصول برای مقایسه ({selectedIds.length}/۴)</h3>
          <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
            {availableProducts.map((p: any) => (
              <button key={p._id} onClick={() => addProduct(p._id)} className="flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs hover:bg-primary/10 hover:border-primary transition-colors">
                <Plus className="h-3 w-3" /> {p.name}
              </button>
            ))}
            {availableProducts.length === 0 && <p className="text-xs text-muted-foreground">محصول دیگری برای اضافه شدن وجود ندارد</p>}
          </div>
        </div>
      )}

      {/* محصولات انتخاب شده */}
      {selectedProducts.length > 0 && (
        <div className="rounded-xl border bg-card overflow-hidden">
          {/* هدر جدول */}
          <div className={`grid gap-4 p-4 border-b`} style={{ gridTemplateColumns: `180px repeat(${selectedProducts.length}, 1fr)` }}>
            <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <Scale className="h-4 w-4" /> ویژگی
            </div>
            {selectedProducts.map((p: any) => (
              <div key={p._id} className="text-center relative">
                <button onClick={() => removeProduct(p._id)} className="absolute -top-1 -right-1 bg-destructive text-white rounded-full p-0.5 z-10"><X className="h-3 w-3" /></button>
                <div className="w-16 h-16 mx-auto rounded-xl bg-muted overflow-hidden mb-2">
                  {p.images?.[0] ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Package className="h-6 w-6 text-muted-foreground" /></div>}
                </div>
                <p className="text-xs font-semibold line-clamp-2">{p.name}</p>
              </div>
            ))}
          </div>

          {/* ردیف‌های مقایسه */}
          <div className="divide-y">
            {/* نام */}
            <div className={`grid gap-4 p-3 text-sm`} style={{ gridTemplateColumns: `180px repeat(${selectedProducts.length}, 1fr)` }}>
              <span className="text-muted-foreground font-medium">نام محصول</span>
              {selectedProducts.map((p: any) => <span key={p._id} className="text-center font-semibold">{p.name}</span>)}
            </div>

            {/* قیمت */}
            <div className={`grid gap-4 p-3 text-sm`} style={{ gridTemplateColumns: `180px repeat(${selectedProducts.length}, 1fr)` }}>
              <span className="text-muted-foreground font-medium">قیمت</span>
              {selectedProducts.map((p: any) => (
                <div key={p._id} className="text-center">
                  {p.salePrice ? (
                    <div>
                      <span className="text-destructive font-bold">{p.salePrice.toLocaleString("fa-IR")} تومان</span>
                      <span className="text-xs text-muted-foreground line-through mr-1">{p.price.toLocaleString("fa-IR")}</span>
                    </div>
                  ) : <span className="font-bold">{p.price.toLocaleString("fa-IR")} تومان</span>}
                </div>
              ))}
            </div>

            {/* موجودی */}
            <div className={`grid gap-4 p-3 text-sm`} style={{ gridTemplateColumns: `180px repeat(${selectedProducts.length}, 1fr)` }}>
              <span className="text-muted-foreground font-medium">موجودی</span>
              {selectedProducts.map((p: any) => (
                <span key={p._id} className={`text-center ${p.stock > 0 ? "text-green-600" : "text-destructive"}`}>
                  {p.stock > 0 ? `${p.stock} عدد` : "ناموجود"}
                </span>
              ))}
            </div>

            {/* امتیاز */}
            <div className={`grid gap-4 p-3 text-sm`} style={{ gridTemplateColumns: `180px repeat(${selectedProducts.length}, 1fr)` }}>
              <span className="text-muted-foreground font-medium">امتیاز</span>
              {selectedProducts.map((p: any) => (
                <span key={p._id} className="text-center flex items-center justify-center gap-1">
                  <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" /> {p.rating?.toFixed(1) || "—"}/۵
                </span>
              ))}
            </div>

            {/* ویژگی‌های داینامیک */}
            {Array.from(allFeatureKeys.entries()).map(([key, label]) => (
              <div key={key} className={`grid gap-4 p-3 text-sm`} style={{ gridTemplateColumns: `180px repeat(${selectedProducts.length}, 1fr)` }}>
                <span className="text-muted-foreground font-medium">{label}</span>
                {selectedProducts.map((p: any) => (
                  <span key={p._id} className="text-center">{p.features?.[key] || "—"}</span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedProducts.length === 0 && (
        <div className="text-center py-16">
          <Scale className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
          <p className="text-muted-foreground text-sm">از بالا محصولاتی را برای مقایسه انتخاب کنید</p>
        </div>
      )}
    </div>
  );
}
