import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Star, Eye, Clock, Flame, ShoppingCart } from "lucide-react";
import { Link } from "react-router";
import { useState, useEffect } from "react";
import { toast } from "sonner";

function CountdownTimer() {
  const [now, setNow] = useState(Date.now());
  
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  
  // End of today (midnight Tehran time - UTC+3:30)
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);
  const diff = Math.max(0, endOfDay.getTime() - now);
  
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  
  return (
    <div className="flex items-center gap-1.5">
      {[
        { value: hours, label: "ساعت" },
        { value: minutes, label: "دقیقه" },
        { value: seconds, label: "ثانیه" },
      ].map((item, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <div className="bg-white/20 backdrop-blur-sm rounded-lg px-2 py-1 text-center min-w-[36px]">
            <span className="text-lg font-extrabold text-white">{String(item.value).padStart(2, "0")}</span>
          </div>
          {i < 2 && <span className="text-white/60 text-xs font-bold">:</span>}
        </div>
      ))}
    </div>
  );
}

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
          {/* Quick add to cart overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
            <button className="bg-primary text-white rounded-xl p-2 shadow-lg"><ShoppingCart className="h-4 w-4" /></button>
          </div>
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-sm mb-1 line-clamp-1">{product.name}</h3>
          <div className="flex items-center gap-1 mb-2">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span className="text-xs text-muted-foreground">{product.rating ?? 0} ({product.reviewCount ?? 0})</span>
          </div>
          <div className="flex items-center gap-2">
            {hasDiscount ? (
              <>
                <span className="text-lg font-bold text-primary">
                  {product.salePrice.toLocaleString("fa-IR")} ت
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
          <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
            <Eye className="h-3 w-3" /> {product.views} بازدید
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

export function FeaturedProducts() {
  const featured = useQuery(api.products.getFeatured, { limit: 8 });

  if (!featured || featured.length === 0) return null;

  // Get discounted products for flash sale section
  const discounted = featured.filter((p) => p.salePrice && p.salePrice < p.price);

  return (
    <section className="py-16 px-4">
      <div className="mx-auto max-w-6xl">
        {/* Flash Sale Banner */}
        {discounted.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-r from-red-500 to-orange-500 rounded-3xl p-6 md:p-8 mb-8"
          >
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
                  <Flame className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-white">فروش ویژه امروز</h2>
                  <p className="text-xs text-white/70">فرصت محدود — تا ۵۰٪ تخفیف</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-white/20 backdrop-blur-sm rounded-xl px-3 py-1.5 text-white text-xs font-bold flex items-center gap-1.5">
                  <Clock className="h-3 w-3" />
                  پایان فروش ویژه:
                </div>
                <CountdownTimer />
              </div>
            </div>
          </motion.div>
        )}

        {/* Featured Products Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold mb-1">محصولات ویژه</h2>
            <p className="text-muted-foreground text-sm">انتخاب‌های برتر ما برای شما</p>
          </div>
          <Link
            to="/products"
            className="text-sm text-primary font-medium hover:underline"
          >
            مشاهده همه ←
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {featured.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
