import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link, useSearchParams } from "react-router";
import { motion } from "framer-motion";
import { Star, Eye, Search, SlidersHorizontal } from "lucide-react";
import { useState, useMemo } from "react";

function ProductCard({ product }: { product: any }) {
  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : 0;

  return (
    <Link to={`/products/${product.slug}`}>
      <motion.div
        whileHover={{ y: -4 }}
        className="clay-card overflow-hidden cursor-pointer group"
      >
        <div className="relative aspect-square bg-muted/50 overflow-hidden">
          {product.images && product.images.length > 0 ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-4xl text-muted-foreground">📦</div>
          )}
          {hasDiscount && (
            <span className="absolute top-3 right-3 clay-badge bg-destructive text-white text-xs font-bold px-2 py-1">
              {discountPercent}%-
            </span>
          )}
          {!product.isActive && (
            <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
              <span className="text-sm font-bold text-muted-foreground">غیرفعال</span>
            </div>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-sm mb-1 line-clamp-1">{product.name}</h3>
          <div className="flex items-center gap-1 mb-2">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs text-muted-foreground">{product.rating ?? 0} ({product.reviewCount ?? 0})</span>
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
          <div className="flex items-center justify-between mt-2">
            <span className={`text-xs ${product.stock > 0 ? "text-green-600" : "text-red-500"}`}>
              {product.stock > 0 ? `${product.stock} موجود` : "ناموجود"}
            </span>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Eye className="h-3 w-3" /> {product.views}
            </span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

export default function ProductListPage() {
  const products = useQuery(api.products.listActive);
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const [search, setSearch] = useState(initialSearch);
  const [sortBy, setSortBy] = useState<"newest" | "price_asc" | "price_desc" | "views">("newest");

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    let result = [...products];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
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
        result.sort((a, b) => b.views - a.views);
        break;
      default:
        result.sort((a, b) => b.createdAt - a.createdAt);
    }

    return result;
  }, [products, search, sortBy]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">محصولات</h1>
        <p className="text-sm text-muted-foreground">مدیریت و مشاهده تمام محصولات</p>
      </div>

      {/* Filters */}
      <div className="clay-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی محصولات..."
            className="clay-input h-10 w-full pl-9 pr-3 text-sm outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="clay-input h-10 px-3 text-sm outline-none"
          >
            <option value="newest">جدیدترین</option>
            <option value="price_asc">ارزان‌ترین</option>
            <option value="price_desc">گران‌ترین</option>
            <option value="views">پربازدیدترین</option>
          </select>
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="clay-card p-12 text-center">
          <p className="text-muted-foreground">محصولی یافت نشد</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
