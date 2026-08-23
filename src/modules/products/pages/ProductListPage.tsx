import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link, useSearchParams } from "react-router";
import { toast } from "sonner";
import { Edit3, Trash2 } from "lucide-react";
import { useState, useMemo, lazy, Suspense } from "react";
import { useConfirm } from "@/components/ui/ConfirmDialog";
const ProductImport = lazy(() => import("@/modules/products/components/ProductImport").then((m) => ({ default: m.ProductImport })));

const SORT_OPTIONS = [
  { value: "newest", label: "جدیدترین" },
  { value: "price_asc", label: "ارزان‌ترین" },
  { value: "price_desc", label: "گران‌ترین" },
  { value: "views", label: "پربازدیدترین" },
] as const;

export default function ProductListPage() {
  const products = useQuery(api.products.listActive);
  const removeProduct = useMutation(api.products.remove);
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const [search, setSearch] = useState(initialSearch);
  const [sortBy, setSortBy] = useState<string>("newest");
  const [showImport, setShowImport] = useState(false);

  const confirmDialog = useConfirm();
  const handleDelete = async (productId: string, productName: string) => {
    if (!await confirmDialog({ title: "حذف محصول", message: `آیا از حذف محصول «${productName}» اطمینان دارید؟`, variant: "danger" })) return;
    try {
      await removeProduct({ productId: productId as any });
      toast.success("محصول حذف شد.");
    } catch (e: any) {
      toast.error(e.message || "خطا در حذف محصول.");
    }
  };

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    let result = [...products];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }
    switch (sortBy) {
      case "price_asc":
        result.sort((a, b) => (a.salePrice ?? a.price) - (b.salePrice ?? b.price));
        break;
      case "price_desc":
        result.sort((a, b) => (b.salePrice ?? b.price) - (a.salePrice ?? a.price));
        break;
      case "views":
        result.sort((a, b) => (b.views || 0) - (a.views || 0));
        break;
      default:
        result.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }
    return result;
  }, [products, search, sortBy]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">محصولات فروشگاه</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {products?.length ?? 0} محصول
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowImport(true)} className="clay-button px-4 py-2 text-sm font-semibold bg-muted text-foreground">
            📥 وارد کردن از اکسل
          </button>
          <Link
            to="/dashboard/products/new"
            className="clay-button px-4 py-2 text-sm font-semibold"
          >
            + افزودن محصول
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="clay-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm pointer-events-none">
            🔍
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو بر اساس نام، توضیحات یا تگ..."
            className="clay-input h-10 w-full pr-9 pl-3 text-sm outline-none"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="clay-input h-10 px-3 text-sm outline-none"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="clay-card p-12 text-center">
          <p className="text-4xl mb-3">📦</p>
          <p className="text-muted-foreground">
            {search ? "محصولی با این مشخصات یافت نشد." : "هنوز محصولی اضافه نشده است."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredProducts.map((product) => {
            const hasDiscount =
              product.salePrice && product.salePrice < product.price;
            const discountPercent = hasDiscount
              ? Math.round(
                  ((product.price - product.salePrice!) / product.price) * 100
                )
              : 0;

            return (
              <div
                key={product._id}
                className="clay-card overflow-hidden group transition-all duration-300 hover:-translate-y-1 hover:shadow-lg relative"
              >
                {/* Action buttons */}
                <div className="absolute top-2 left-2 z-10 flex gap-1">
                  <Link to={`/dashboard/products/edit/${product.slug}`} className="p-1.5 rounded-lg bg-background/80 backdrop-blur-sm hover:bg-background transition-colors">
                    <Edit3 className="h-3 w-3 text-muted-foreground" />
                  </Link>
                  <button onClick={(e) => { e.preventDefault(); handleDelete(product._id, product.name); }} className="p-1.5 rounded-lg bg-background/80 backdrop-blur-sm hover:bg-rose-50 transition-colors">
                    <Trash2 className="h-3 w-3 text-rose-500" />
                  </button>
                </div>

                <Link to={`/dashboard/products/${product.slug}`}>
                <div className="cursor-pointer">
                  {/* Image */}
                  <div className="relative aspect-square bg-muted/50 overflow-hidden">
                    {product.images && product.images.length > 0 ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-4xl text-muted-foreground">
                        📦
                      </div>
                    )}
                    {hasDiscount && (
                      <span className="absolute top-3 right-3 bg-destructive text-white text-xs font-bold px-2 py-1 rounded-lg">
                        {discountPercent}%-
                      </span>
                    )}
                    {!product.isActive && (
                      <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                        <span className="text-sm font-medium text-muted-foreground">
                          غیرفعال
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <h3 className="font-semibold text-sm mb-1 line-clamp-1">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-1 mb-2">
                      <span className="text-amber-400 text-xs">★</span>
                      <span className="text-xs text-muted-foreground">
                        {product.rating ?? 0} ({product.reviewCount ?? 0})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {hasDiscount ? (
                        <>
                          <span className="text-lg font-bold text-primary">
                            {product.salePrice!.toLocaleString("fa-IR")} ت
                          </span>
                          <span className="text-xs text-muted-foreground line-through">
                            {product.price.toLocaleString("fa-IR")} ت
                          </span>
                        </>
                      ) : (
                        <span className="text-lg font-bold text-primary">
                          {product.price.toLocaleString("fa-IR")} ت
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span
                        className={`text-xs font-medium ${
                          product.stock > 0
                            ? "text-emerald-600"
                            : "text-rose-500"
                        }`}
                      >
                        {product.stock > 0
                          ? `${product.stock} عدد موجود`
                          : "ناموجود"}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        👁 {product.views || 0}
                      </span>
                    </div>
                  </div>
                </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}
      {showImport && (
        <Suspense fallback={<div className="text-center p-4 text-muted-foreground text-sm">در حال بارگذاری...</div>}>
          <ProductImport onClose={() => setShowImport(false)} />
        </Suspense>
      )}
    </div>
  );
}
