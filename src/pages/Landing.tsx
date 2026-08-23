import { SEO } from "@/components/SEO";
import { HeroSlider } from "@/modules/landing/components/HeroSlider";
import { CategoryShowcase } from "@/modules/landing/components/CategoryShowcase";
import { FeaturedProducts } from "@/modules/landing/components/FeaturedProducts";
import { LandingFooter } from "@/modules/landing/components/Footer";
import { LiveChatWidget } from "@/modules/shared/ui/LiveChatWidget";
import { motion } from "framer-motion";
import { Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useNavigate } from "react-router";
import { Star, ArrowLeft, Zap, Shield, Truck, Headphones, Clock, Flame, TrendingUp, Gift, ChevronLeft, ShoppingCart } from "lucide-react";

function ProductCard({ product, compact }: { product: any; compact?: boolean }) {
  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const discountPercent = hasDiscount ? Math.round(((product.price - product.salePrice!) / product.price) * 100) : 0;

  return (
    <Link to={`/products/${product.slug}`}>
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ duration: 0.2 }}
        className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:shadow-gray-200/50 transition-all duration-300"
      >
        {/* Image */}
        <div className="relative bg-gray-50 overflow-hidden">
          <div className={`aspect-square ${compact ? "aspect-[4/3]" : ""}`}>
            {product.images?.[0] ? (
              <img
                src={product.images[0]}
                alt={product.name}
                className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            ) : (
              <div className="h-full flex items-center justify-center text-4xl text-gray-300">📦</div>
            )}
          </div>
          {/* Discount badge */}
          {hasDiscount && (
            <div className="absolute top-3 right-3 bg-red-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-xl shadow-lg">
              {discountPercent}٪-
            </div>
          )}
          {/* Quick view overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300" />
        </div>

        {/* Info */}
        <div className="p-4">
          <h3 className="font-semibold text-sm text-gray-800 line-clamp-2 mb-2 leading-relaxed">{product.name}</h3>

          {/* Rating */}
          <div className="flex items-center gap-1 mb-3">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`h-3 w-3 ${i < Math.round(product.rating || 0) ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200"}`} />
              ))}
            </div>
            <span className="text-[11px] text-gray-400">({product.reviewCount || 0})</span>
          </div>

          {/* Price */}
          <div className="flex items-end justify-between">
            <div>
              {hasDiscount ? (
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-extrabold text-gray-900">{product.salePrice!.toLocaleString("fa-IR")}</span>
                  <span className="text-xs text-gray-400 line-through">{product.price.toLocaleString("fa-IR")}</span>
                </div>
              ) : (
                <span className="text-lg font-extrabold text-gray-900">{product.price.toLocaleString("fa-IR")}</span>
              )}
              <span className="text-[10px] text-gray-400 mr-1">تومان</span>
            </div>
            {hasDiscount && (
              <span className="text-[10px] font-bold bg-red-50 text-red-500 px-2 py-0.5 rounded-lg">
                -{discountPercent}٪
              </span>
            )}
          </div>

          {/* Stock indicator */}
          {product.stock <= (product.stockAlert || 5) && product.stock > 0 && (
            <div className="mt-2 flex items-center gap-1">
              <div className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-[10px] text-amber-600 font-medium">فقط {product.stock} عدد باقی‌مانده</span>
            </div>
          )}
        </div>
      </motion.div>
    </Link>
  );
}

function FeaturesStrip() {
  const features = [
    { icon: Truck, title: "ارسال رایگان", desc: "بالای ۵۰۰ هزار تومان", color: "bg-blue-50 text-blue-600" },
    { icon: Shield, title: "ضمانت اصالت", desc: "۱۰۰٪ اورجینال", color: "bg-green-50 text-green-600" },
    { icon: Headphones, title: "پشتیبانی ۲۴/۷", desc: "همیشه در دسترس", color: "bg-purple-50 text-purple-600" },
    { icon: Zap, title: "ارسال سریع", desc: "۱-۳ روز کاری", color: "bg-amber-50 text-amber-600" },
  ];

  return (
    <section className="py-6 px-4">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-3 bg-white rounded-2xl border border-gray-100 p-4 hover:shadow-md transition-shadow"
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${f.color}`}>
                <f.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-800">{f.title}</p>
                <p className="text-[11px] text-gray-400">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FlashSaleSection() {
  const products = useQuery(api.products.getFeatured, { limit: 6 });
  if (!products || products.length === 0) return null;

  const discounted = products.filter((p) => p.salePrice && p.salePrice < p.price);
  if (discounted.length === 0) return null;

  return (
    <section className="py-10 px-4">
      <div className="mx-auto max-w-7xl">
        <div className="bg-gradient-to-r from-red-500 to-orange-500 rounded-3xl p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
                <Flame className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-white">پیشنهاد ویژه و شگفت‌انگیز</h2>
                <p className="text-xs text-white/70">فرصت محدود — تا ۵۰٪ تخفیف</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="bg-white/20 backdrop-blur-sm rounded-xl px-3 py-1.5 text-white text-xs font-bold">
                <Clock className="h-3 w-3 inline ml-1" />
                مهلت خرید محدود
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {discounted.slice(0, 6).map((product) => (
              <Link key={product._id} to={`/products/${product.slug}`}>
                <div className="bg-white rounded-2xl p-3 hover:shadow-lg transition-all hover:-translate-y-1">
                  <div className="aspect-square rounded-xl bg-gray-50 overflow-hidden mb-2">
                    {product.images?.[0] ? (
                      <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full flex items-center justify-center text-2xl">📦</div>
                    )}
                  </div>
                  <p className="text-[11px] font-medium text-gray-700 line-clamp-2">{product.name}</p>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-sm font-extrabold text-red-600">{product.salePrice!.toLocaleString("fa-IR")}</span>
                    <span className="text-[9px] text-gray-400">ت</span>
                  </div>
                  <span className="text-[10px] text-gray-400 line-through">{product.price.toLocaleString("fa-IR")} ت</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function PopularCategories() {
  const categories = useQuery(api.categories.listActive);
  if (!categories || categories.length === 0) return null;

  const emojis: Record<string, string> = {
    mobile: "📱", laptop: "💻", clothes: "👕", home: "🏠", "phone-accessories": "🎧", "gaming-laptop": "🎮",
  };

  return (
    <section className="py-10 px-4 bg-gray-50">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-extrabold text-gray-900">دسته‌بندی‌های پرطرفدار</h2>
          <Link to="/products" className="text-sm text-primary font-semibold flex items-center gap-1 hover:underline">
            مشاهده همه <ChevronLeft className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
          {categories.slice(0, 6).map((cat: any, i: number) => (
            <motion.div
              key={cat._id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
            >
              <Link to={`/products?category=${cat.slug}`}>
                <div className="bg-white rounded-2xl border border-gray-100 p-5 text-center hover:shadow-lg hover:border-primary/20 transition-all hover:-translate-y-1 group">
                  <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">
                    {emojis[cat.slug] || "📂"}
                  </div>
                  <p className="text-sm font-bold text-gray-800">{cat.name}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProductSection({ title, subtitle, queryFn, icon: Icon }: { title: string; subtitle: string; queryFn: any; icon: any }) {
  const products = queryFn;
  if (!products || products.length === 0) return null;

  return (
    <section className="py-10 px-4">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-gray-900">{title}</h2>
              <p className="text-xs text-gray-400">{subtitle}</p>
            </div>
          </div>
          <Link to="/products" className="text-sm text-primary font-semibold flex items-center gap-1 hover:underline">
            مشاهده همه <ChevronLeft className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {products.slice(0, 5).map((product: any) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

function BannerSection() {
  return (
    <section className="py-8 px-4">
      <div className="mx-auto max-w-7xl">
        <div className="grid md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-3xl p-6 text-white relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 h-24 w-24 rounded-full bg-white/10 -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 h-16 w-16 rounded-full bg-white/10 translate-x-1/3 translate-y-1/3" />
            <Gift className="h-8 w-8 mb-3 text-blue-200" />
            <h3 className="text-lg font-bold mb-1">کد تخفیف ۱۰٪</h3>
            <p className="text-xs text-blue-200 mb-3">برای خرید اول — کد: WELCOME10</p>
            <span className="text-xs font-mono bg-white/20 px-3 py-1 rounded-lg">WELCOME10</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-3xl p-6 text-white relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 h-20 w-20 rounded-full bg-white/10 translate-x-1/2 -translate-y-1/2" />
            <Truck className="h-8 w-8 mb-3 text-emerald-200" />
            <h3 className="text-lg font-bold mb-1">ارسال رایگان</h3>
            <p className="text-xs text-emerald-200">برای سفارش‌های بالای ۵۰۰ هزار تومان</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-3xl p-6 text-white relative overflow-hidden"
          >
            <div className="absolute bottom-0 left-0 h-20 w-20 rounded-full bg-white/10 -translate-x-1/3 translate-y-1/3" />
            <TrendingUp className="h-8 w-8 mb-3 text-amber-200" />
            <h3 className="text-lg font-bold mb-1">فروش ویژه</h3>
            <p className="text-xs text-amber-200">تا ۵۰٪ تخفیف روی محصولات منتخب</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="py-16 px-4">
      <div className="mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-gray-900 to-gray-800 p-12 text-center"
        >
          <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-24 w-24 rounded-full bg-accent/20 blur-2xl" />
          <div className="relative">
            <h2 className="text-3xl font-extrabold text-white mb-3">
              آماده‌اید شروع کنید؟
            </h2>
            <p className="text-gray-400 mb-8 max-w-md mx-auto leading-relaxed">
              همین الان به Clubinex بپیوندید و از تخفیف‌ها و محصولات ویژه بهره‌مند شوید.
            </p>
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 rounded-2xl bg-white text-gray-900 px-8 py-3.5 text-sm font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
            >
              ساخت حساب رایگان
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Navbar() {
  const navigate = useNavigate();
  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm">
      <div className="mx-auto max-w-7xl flex items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center bg-primary rounded-xl text-white text-sm font-bold">
            Cx
          </div>
          <span className="text-lg font-extrabold tracking-tight text-gray-900 hidden sm:block">Clubinex</span>
        </Link>

        <div className="flex-1 max-w-xl mx-6 hidden md:block">
          <form onSubmit={(e) => { e.preventDefault(); const q = (e.target as any).search.value; if (q.trim()) navigate(`/products?search=${encodeURIComponent(q)}`); }} className="relative">
            <input
              name="search"
              type="text"
              placeholder="جستجوی محصولات..."
              className="w-full h-10 rounded-xl bg-gray-100 border-0 pl-4 pr-10 text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
            <button type="submit" className="absolute left-3 top-1/2 -translate-y-1/2">
              <svg className="h-4 w-4 text-gray-400 hover:text-primary transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </form>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/products" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors hidden sm:block">
            فروشگاه
          </Link>
          <Link to="/blog" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors hidden sm:block">
            بلاگ
          </Link>
          <Link to="/compare" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors hidden sm:block">
            مقایسه
          </Link>
          <Link to="/dashboard/cart" className="flex items-center gap-1.5 text-gray-600 hover:text-primary transition-colors p-2 rounded-xl hover:bg-gray-100">
            <ShoppingCart className="h-5 w-5" />
          </Link>
          <Link to="/auth" className="rounded-xl bg-primary text-white px-5 py-2.5 text-sm font-bold hover:bg-primary/90 transition-colors shadow-sm">
            ورود / ثبت‌نام
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default function Landing() {
  const featured = useQuery(api.products.getFeatured, { limit: 5 });
  const newest = useQuery(api.products.getNewest, { limit: 5 });
  const mostViewed = useQuery(api.products.getMostViewed, { limit: 5 });

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <HeroSlider />
      <FeaturesStrip />
      <FlashSaleSection />
      <BannerSection />
      <CategoryShowcase />
      <ProductSection title="محصولات پرفروش" subtitle="محبوب‌ترین محصولات فروشگاه" queryFn={featured} icon={TrendingUp} />
      <ProductSection title="جدیدترین محصولات" subtitle="تازه‌ترین کالاهای اضافه‌شده" queryFn={newest} icon={Zap} />
      <PopularCategories />
      <ProductSection title="پربازدیدترین" subtitle="محصولات مورد توجه کاربران" queryFn={mostViewed} icon={Star} />
      <FeaturedProducts />
      <CTASection />
      <LandingFooter />
      <LiveChatWidget />
    </div>
  );
}
