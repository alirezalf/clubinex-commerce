import { motion } from "framer-motion";
import { ArrowLeft, Sparkles, ShoppingBag, Percent, Truck } from "lucide-react";
import { Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export function HeroSlider() {
  const featured = useQuery(api.products.getFeatured, { limit: 4 });

  return (
    <section className="relative overflow-hidden">
      {/* Main Hero */}
      <div className="relative min-h-[520px] flex items-center">
        {/* Background gradient mesh */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/80 to-accent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_50%,_oklch(1_0_0_/_0.15)_0%,_transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,_oklch(1_0_0_/_0.1)_0%,_transparent_50%)]" />

        {/* Decorative shapes */}
        <div className="absolute top-20 right-[15%] h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute bottom-10 left-[10%] h-48 w-48 rounded-full bg-accent/20 blur-2xl" />

        {/* Content */}
        <div className="relative mx-auto max-w-7xl px-4 py-16 w-full">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            {/* Text side */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7 }}
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-sm px-4 py-1.5 mb-6">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span className="text-xs font-semibold text-white/90">فروش ویژه تا ۵۰٪ تخفیف</span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-5 tracking-tight">
                خرید هوشمند،
                <br />
                <span className="text-amber-300">زندگی آسان‌تر</span>
              </h1>

              <p className="text-lg text-white/75 max-w-lg mb-8 leading-relaxed">
                هزاران محصول متنوع با بهترین قیمت‌ها، ارسال سریع به سراسر کشور و ضمانت اصالت کالا.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2.5 rounded-2xl bg-white text-primary px-8 py-3.5 text-sm font-bold shadow-lg shadow-black/10 hover:shadow-xl hover:shadow-black/15 hover:-translate-y-0.5 transition-all"
                >
                  <ShoppingBag className="h-4.5 w-4.5" />
                  شروع خرید
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-2xl bg-white/10 backdrop-blur-sm text-white px-6 py-3.5 text-sm font-semibold border border-white/20 hover:bg-white/20 transition-all"
                >
                  مشاهده تخفیف‌ها
                </Link>
              </div>

              {/* Trust badges */}
              <div className="flex items-center gap-6 mt-10">
                {[
                  { icon: Truck, text: "ارسال رایگان بالای ۵۰۰ هزار تومان" },
                  { icon: Percent, text: "تا ۵۰٪ تخفیف روی محصولات" },
                ].map((b, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <b.icon className="h-4 w-4 text-amber-300" />
                    <span className="text-xs text-white/70">{b.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Product preview cards */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="hidden lg:grid grid-cols-2 gap-4"
            >
              {featured?.slice(0, 4).map((product, i) => {
                const hasDiscount = product.salePrice && product.salePrice < product.price;
                return (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + i * 0.12 }}
                  >
                    <Link to={`/products/${product.slug}`}>
                      <div className={`rounded-3xl bg-white/95 backdrop-blur-sm p-4 shadow-xl shadow-black/10 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ${i === 0 ? "col-span-2" : ""}`}>
                        <div className={`rounded-2xl bg-muted/50 overflow-hidden mb-3 ${i === 0 ? "aspect-[2/1]" : "aspect-square"}`}>
                          {product.images?.[0] ? (
                            <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full flex items-center justify-center text-3xl">📦</div>
                          )}
                        </div>
                        <h3 className="font-semibold text-sm text-gray-900 line-clamp-1">{product.name}</h3>
                        <div className="flex items-center gap-2 mt-1.5">
                          {hasDiscount ? (
                            <>
                              <span className="text-base font-extrabold text-primary">{product.salePrice!.toLocaleString("fa-IR")} ت</span>
                              <span className="text-xs text-gray-400 line-through">{product.price.toLocaleString("fa-IR")} ت</span>
                              <span className="text-[10px] font-bold bg-red-500 text-white px-1.5 py-0.5 rounded-md">
                                {Math.round(((product.price - product.salePrice!) / product.price) * 100)}%
                              </span>
                            </>
                          ) : (
                            <span className="text-base font-extrabold text-primary">{product.price.toLocaleString("fa-IR")} ت</span>
                          )}
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Bottom promo strip */}
      <div className="bg-gray-900">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-center gap-8 overflow-hidden">
          {["📦 ارسال رایگان", "✅ ضمانت اصالت", "🔒 پرداخت امن", "⚡ ارسال سریع", "💰 بهترین قیمت"].map((item, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 + i * 0.1 }}
              className="text-xs text-white/60 whitespace-nowrap font-medium"
            >
              {item}
            </motion.span>
          ))}
        </div>
      </div>
    </section>
  );
}
