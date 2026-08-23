import { SEO } from "@/components/SEO";
import { HeroSlider } from "@/modules/landing/components/HeroSlider";
import { CategoryNav } from "@/modules/landing/components/CategoryNav";
import { CategoryShowcase } from "@/modules/landing/components/CategoryShowcase";
import { FeaturedProducts } from "@/modules/landing/components/FeaturedProducts";
import { LandingFooter } from "@/modules/landing/components/Footer";
import { LiveChatWidget } from "@/modules/shared/ui/LiveChatWidget";
import { motion, useInView } from "framer-motion";
import { Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useNavigate } from "react-router";
import { useRef } from "react";
import {
  Star, ArrowLeft, Zap, Shield, Truck, Headphones,
  Clock, Flame, TrendingUp, Gift, ChevronLeft,
  ShoppingCart, Sparkles, Heart, Eye, Package,
  CreditCard, RotateCcw
} from "lucide-react";

/** کارت محصول با طراحی مدرن */
function ProductCard({ product, index = 0 }: { product: any; index?: number }) {
  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.salePrice!) / product.price) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
    >
      <Link to={`/products/${product.slug}`}>
        <div className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-2xl hover:shadow-gray-200/60 transition-all duration-300 relative">
          {/* تصویر */}
          <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
            <div className="aspect-square">
              {product.images?.[0] ? (
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                />
              ) : (
                <div className="h-full flex items-center justify-center text-4xl text-gray-300">📦</div>
              )}
            </div>
            {/* بج تخفیف */}
            {hasDiscount && (
              <div className="absolute top-3 right-3 bg-gradient-to-r from-red-500 to-pink-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-xl shadow-lg">
                {discountPercent}٪-
              </div>
            )}
            {/* آیکون‌های هاور */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
              <div className="flex gap-2">
                <div className="bg-white/90 backdrop-blur-sm rounded-xl p-2.5 shadow-lg text-gray-700 hover:text-primary transition-colors cursor-pointer">
                  <Eye className="h-4 w-4" />
                </div>
                <div className="bg-white/90 backdrop-blur-sm rounded-xl p-2.5 shadow-lg text-gray-700 hover:text-red-500 transition-colors cursor-pointer">
                  <Heart className="h-4 w-4" />
                </div>
                <div className="bg-white/90 backdrop-blur-sm rounded-xl p-2.5 shadow-lg text-gray-700 hover:text-primary transition-colors cursor-pointer">
                  <ShoppingCart className="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>
          {/* اطلاعات */}
          <div className="p-4">
            <h3 className="font-semibold text-sm text-gray-800 line-clamp-2 mb-2 leading-relaxed group-hover:text-primary transition-colors">
              {product.name}
            </h3>
            {/* امتیاز */}
            <div className="flex items-center gap-1 mb-3">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3 w-3 ${
                      i < Math.round(product.rating || 0)
                        ? "fill-amber-400 text-amber-400"
                        : "fill-gray-200 text-gray-200"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] text-gray-400">({product.reviewCount || 0})</span>
            </div>
            {/* قیمت */}
            <div className="flex items-end justify-between">
              <div>
                {hasDiscount ? (
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-extrabold text-gray-900">
                      {product.salePrice!.toLocaleString("fa-IR")}
                    </span>
                    <span className="text-xs text-gray-400 line-through">
                      {product.price.toLocaleString("fa-IR")}
                    </span>
                  </div>
                ) : (
                  <span className="text-lg font-extrabold text-gray-900">
                    {product.price.toLocaleString("fa-IR")}
                  </span>
                )}
                <span className="text-[10px] text-gray-400 mr-1">تومان</span>
              </div>
              {hasDiscount && (
                <span className="text-[10px] font-bold bg-red-50 text-red-500 px-2 py-0.5 rounded-lg">
                  -{discountPercent}٪
                </span>
              )}
            </div>
            {/* موجودی */}
            {product.stock <= (product.stockAlert || 5) && product.stock > 0 && (
              <div className="mt-2 flex items-center gap-1">
                <div className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-[10px] text-amber-600 font-medium">
                  فقط {product.stock} عدد باقی‌مانده
                </span>
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/** نوار ویژگی‌ها با انیمیشن */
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
              className="flex items-center gap-3 bg-white rounded-2xl border border-gray-100 p-4 hover:shadow-md transition-shadow group"
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${f.color} group-hover:scale-110 transition-transform`}>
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

/** بخش فروش ویژه با تایمر شمارش معکوس */
function FlashSaleSection() {
  const products = useQuery(api.products.getFeatured, { limit: 6 });
  if (!products || products.length === 0) return null;

  const discounted = products.filter((p) => p.salePrice && p.salePrice < p.price);
  if (discounted.length === 0) return null;

  return (
    <section className="py-10 px-4">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-gradient-to-r from-red-500 via-pink-500 to-rose-500 rounded-3xl p-6 md:p-8 relative overflow-hidden"
        >
          {/* اشکال تزئینی */}
          <div className="absolute top-0 left-0 h-32 w-32 rounded-full bg-white/10 -translate-x-1/2 -translate-y-1/2 blur-xl" />
          <div className="absolute bottom-0 right-0 h-24 w-24 rounded-full bg-white/10 translate-x-1/3 translate-y-1/3 blur-xl" />

          <div className="relative flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20"
              >
                <Flame className="h-5 w-5 text-white" />
              </motion.div>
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

          <div className="relative grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {discounted.slice(0, 6).map((product) => (
              <Link key={product._id} to={`/products/${product.slug}`}>
                <motion.div
                  whileHover={{ y: -4, scale: 1.02 }}
                  className="bg-white rounded-2xl p-3 hover:shadow-lg transition-all"
                >
                  <div className="aspect-square rounded-xl bg-gray-50 overflow-hidden mb-2">
                    {product.images?.[0] ? (
                      <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full flex items-center justify-center text-2xl">📦</div>
                    )}
                  </div>
                  <p className="text-[11px] font-medium text-gray-700 line-clamp-2">{product.name}</p>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-sm font-extrabold text-red-600">
                      {product.salePrice!.toLocaleString("fa-IR")}
                    </span>
                    <span className="text-[9px] text-gray-400">ت</span>
                  </div>
                  <span className="text-[10px] text-gray-400 line-through">
                    {product.price.toLocaleString("fa-IR")} ت
                  </span>
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/** بخش بنرهای تبلیغاتی */
function BannerSection() {
  const banners = [
    {
      gradient: "from-indigo-600 to-purple-700",
      icon: Gift,
      title: "کد تخفیف ۱۰٪",
      desc: "برای خرید اول — کد: WELCOME10",
      badge: "WELCOME10",
    },
    {
      gradient: "from-emerald-500 to-teal-600",
      icon: Truck,
      title: "ارسال رایگان",
      desc: "برای سفارش‌های بالای ۵۰۰ هزار تومان",
      badge: null,
    },
    {
      gradient: "from-amber-500 to-orange-500",
      icon: TrendingUp,
      title: "فروش ویژه",
      desc: "تا ۵۰٪ تخفیف روی محصولات منتخب",
      badge: null,
    },
  ];

  return (
    <section className="py-8 px-4">
      <div className="mx-auto max-w-7xl">
        <div className="grid md:grid-cols-3 gap-4">
          {banners.map((b, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4, scale: 1.02 }}
              className={`bg-gradient-to-br ${b.gradient} rounded-3xl p-6 text-white relative overflow-hidden cursor-pointer group`}
            >
              {/* اشکال تزئینی */}
              <div className="absolute top-0 left-0 h-24 w-24 rounded-full bg-white/10 -translate-x-1/2 -translate-y-1/2 group-hover:scale-150 transition-transform duration-500" />
              <div className="absolute bottom-0 right-0 h-16 w-16 rounded-full bg-white/10 translate-x-1/3 translate-y-1/3 group-hover:scale-125 transition-transform duration-500" />

              <b.icon className="h-8 w-8 mb-3 text-white/80" />
              <h3 className="text-lg font-bold mb-1">{b.title}</h3>
              <p className="text-xs text-white/70 mb-3">{b.desc}</p>
              {b.badge && (
                <span className="text-xs font-mono bg-white/20 backdrop-blur-sm px-3 py-1 rounded-lg">
                  {b.badge}
                </span>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** بخش محصولات با عنوان */
function ProductSection({
  title,
  subtitle,
  products,
  icon: Icon,
}: {
  title: string;
  subtitle: string;
  products: any[] | undefined;
  icon: any;
}) {
  if (!products || products.length === 0) return null;

  return (
    <section className="py-10 px-4">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <motion.div
              initial={{ scale: 0.8 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"
            >
              <Icon className="h-5 w-5" />
            </motion.div>
            <div>
              <h2 className="text-xl font-extrabold text-gray-900">{title}</h2>
              <p className="text-xs text-gray-400">{subtitle}</p>
            </div>
          </div>
          <Link
            to="/products"
            className="text-sm text-primary font-semibold flex items-center gap-1 hover:underline group"
          >
            مشاهده همه
            <ChevronLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {products.slice(0, 5).map((product: any, i: number) => (
            <ProductCard key={product._id} product={product} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/** بخش CTA نهایی */
function CTASection() {
  return (
    <section className="py-16 px-4">
      <div className="mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 p-12 text-center"
        >
          {/* اشکال تزئینی متحرک */}
          <motion.div
            animate={{ scale: [1, 1.2, 1], rotate: [0, 5, 0] }}
            transition={{ duration: 6, repeat: Infinity }}
            className="absolute top-0 right-0 h-32 w-32 rounded-full bg-primary/20 blur-3xl"
          />
          <motion.div
            animate={{ scale: [1, 1.3, 1], rotate: [0, -5, 0] }}
            transition={{ duration: 8, repeat: Infinity }}
            className="absolute bottom-0 left-0 h-24 w-24 rounded-full bg-accent/20 blur-2xl"
          />

          <div className="relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Sparkles className="h-8 w-8 text-primary mx-auto mb-4" />
              <h2 className="text-3xl font-extrabold text-white mb-3">
                آماده‌اید شروع کنید؟
              </h2>
              <p className="text-gray-400 mb-8 max-w-md mx-auto leading-relaxed">
                همین الان به فروشگاه بپیوندید و از تخفیف‌ها و محصولات ویژه بهره‌مند شوید.
              </p>
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 rounded-2xl bg-white text-gray-900 px-8 py-3.5 text-sm font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
              >
                ساخت حساب رایگان
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/** ناوبری اصلی با جستجو */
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
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const q = (e.target as any).search.value;
              if (q.trim()) navigate(`/products?search=${encodeURIComponent(q)}`);
            }}
            className="relative"
          >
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

/** صفحه اصلی */
export default function Landing() {
  const featured = useQuery(api.products.getFeatured, { limit: 5 });
  const newest = useQuery(api.products.getNewest, { limit: 5 });
  const mostViewed = useQuery(api.products.getMostViewed, { limit: 5 });

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title="فروشگاه آنلاین | خرید آنلاین با بهترین قیمت"
        description="خرید آنلاین محصولات متنوع با بهترین قیمت، ارسال سریع و ضمانت اصالت"
        keywords="فروشگاه, خرید آنلاین, تخفیف, ارسال رایگان"
      />
      <Navbar />
      <CategoryNav />
      <HeroSlider />
      <FeaturesStrip />
      <FlashSaleSection />
      <BannerSection />
      <CategoryShowcase />
      <ProductSection
        title="محصولات پرفروش"
        subtitle="محبوب‌ترین محصولات فروشگاه"
        products={featured}
        icon={TrendingUp}
      />
      <ProductSection
        title="جدیدترین محصولات"
        subtitle="تازه‌ترین کالاهای اضافه‌شده"
        products={newest}
        icon={Zap}
      />
      <FeaturedProducts />
      <ProductSection
        title="پربازدیدترین"
        subtitle="محصولات مورد توجه کاربران"
        products={mostViewed}
        icon={Star}
      />
      <CTASection />
      <LandingFooter />
      <LiveChatWidget />
    </div>
  );
}
