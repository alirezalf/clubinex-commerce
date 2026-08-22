import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { Star, Eye, Search, SlidersHorizontal } from "lucide-react";
import { useState, useMemo } from "react";

function ProductCard({ product }: { product: any }) {
  const hasDiscount = product.salePrice && product.salePrice < product.price;
  return (
    <Link to={`/products/${product.slug}`}>
      <motion.div whileHover={{ y: -4 }} className="clay-card overflow-hidden cursor-pointer group">
        <div className="relative aspect-square bg-muted/50 overflow-hidden">
          {product.images && product.images.length > 0 ? (
            <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <div className="flex h-full items-center justify-center text-4xl text-muted-foreground">📦</div>
          )}
          {hasDiscount && (
            <span className="absolute top-3 right-3 clay-badge bg-destructive text-white text-xs font-bold px-2 py-1">
              {Math.round(((product.price - product.salePrice) / product.price) * 100)}%-
            </span>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-sm mb-1 line-clamp-1">{product.name}</h3>
          <div className="flex items-center gap-1 mb-2">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs text-muted-foreground">{product.rating ?? 0}</span>
          </div>
          <div className="flex items-center gap-2">
            {hasDiscount ? (
              <>
                <span className="text-lg font-bold text-primary">{product.salePrice.toLocaleString("fa-IR")} ت</span>
                <span className="text-xs text-muted-foreground line-through">{product.price.toLocaleString("fa-IR")} ت</span>
              </>
            ) : (
              <span className="text-lg font-bold text-primary">{product.price.toLocaleString("fa-IR")} ت</span>
            )}
          </div>
          <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
            <Eye className="h-3 w-3" /> {product.views} بازدید
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

export default function StoreProductsPage() {
  const products = useQuery(api.products.listActive);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "price_asc" | "price_desc" | "views">("newest");

  const filtered = useMemo(() => {
    if (!products) return [];
    let result = [...products];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }
    switch (sortBy) {
      case "price_asc": result.sort((a, b) => (a.salePrice ?? a.price) - (b.salePrice ?? b.price)); break;
      case "price_desc": result.sort((a, b) => (b.salePrice ?? b.price) - (a.salePrice ?? a.price)); break;
      case "views": result.sort((a, b) => b.views - a.views); break;
      default: result.sort((a, b) => b.createdAt - a.createdAt);
    }
    return result;
  }, [products, search, sortBy]);

  return (
    <div className="min-h-screen bg-background">
      <nav className="clay-nav sticky top-0 z-50 px-4 py-3">
        <div className="mx-auto max-w-6xl flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="clay-icon flex h-9 w-9 items-center justify-center bg-primary text-white text-sm font-bold">CC</div>
            <span className="text-lg font-bold hidden sm:block">Clay Commerce</span>
          </Link>
          <Link to="/auth" className="clay-button px-4 py-2 text-sm font-semibold">ورود</Link>
        </div>
      </nav>

      <div className="mx-auto max-w-6xl py-8 px-4">
        <h1 className="text-2xl font-bold mb-6">محصولات</h1>

        <div className="clay-card p-4 flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="جستجو..." className="clay-input h-10 w-full pl-9 pr-3 text-sm outline-none" />
          </div>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className="clay-input h-10 px-3 text-sm outline-none">
            <option value="newest">جدیدترین</option>
            <option value="price_asc">ارزان‌ترین</option>
            <option value="price_desc">گران‌ترین</option>
            <option value="views">پربازدیدترین</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="clay-card p-12 text-center"><p className="text-muted-foreground">محصولی یافت نشد</p></div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((product) => <ProductCard key={product._id} product={product} />)}
          </div>
        )}
      </div>
    </div>
  );
}
