import { HeroSlider } from "@/modules/landing/components/HeroSlider";
import { CategoryShowcase } from "@/modules/landing/components/CategoryShowcase";
import { FeaturedProducts } from "@/modules/landing/components/FeaturedProducts";
import { LandingFooter } from "@/modules/landing/components/Footer";
import { motion } from "framer-motion";
import { Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Star, ShoppingCart, ArrowLeft, Eye, Zap, Shield, Truck, Headphones } from "lucide-react";

function ProductCard({ product }: { product: any }) {
  const hasDiscount = product.salePrice && product.salePrice < product.price;
  return (
    <Link to={`/products/${product.slug}`}>
      <motion.div whileHover={{ y: -4 }} className="clay-card overflow-hidden cursor-pointer group">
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
        </div>
      </motion.div>
    </Link>
  );
}

function FeaturesSection() {
  const features = [
    { icon: Truck, title: "ارسال سریع", desc: "تحویل در کوتاه‌ترین زمان" },
    { icon: Shield, title: "ضمانت اصالت", desc: "محصولات اصل و با کیفیت" },
    { icon: Headphones, title: "پشتیبانی ۲۴ ساعته", desc: "همیشه در کنار شما" },
    { icon: Zap, title: "پرداخت امن", desc: "درگاه بانکی معتبر" },
  ];

  return (
    <section className="py-16 px-4">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="clay-card p-6 text-center"
            >
              <div className="clay-icon mx-auto flex h-12 w-12 items-center justify-center bg-primary/10 text-primary mb-3">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-sm mb-1">{f.title}</h3>
              <p className="text-xs text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function NewestProducts() {
  const products = useQuery(api.products.getNewest, { limit: 8 });
  if (!products || products.length === 0) return null;

  return (
    <section className="py-16 px-4 bg-muted/30">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold mb-1">جدیدترین محصولات</h2>
            <p className="text-muted-foreground text-sm">تازه‌ترین محصولات اضافه شده</p>
          </div>
          <Link to="/products" className="text-sm text-primary font-medium hover:underline">
            مشاهده همه →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Navbar() {
  return (
    <nav className="clay-nav sticky top-0 z-50 px-4 py-3">
      <div className="mx-auto max-w-6xl flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="clay-icon flex h-9 w-9 items-center justify-center bg-primary text-white text-sm font-bold">
            CC
          </div>
          <span className="text-lg font-bold hidden sm:block">Clay Commerce</span>
        </Link>

        <div className="flex items-center gap-3">
          <Link to="/products" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors hidden sm:block">
            محصولات
          </Link>
          <Link
            to="/auth"
            className="clay-button px-4 py-2 text-sm font-semibold"
          >
            ورود / ثبت‌نام
          </Link>
        </div>
      </div>
    </nav>
  );
}

function CTASection() {
  return (
    <section className="py-16 px-4">
      <div className="mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="clay-card p-10 text-center bg-gradient-to-br from-primary/10 to-accent/10"
        >
          <h2 className="text-2xl md:text-3xl font-bold mb-3">
            آماده خرید هستید؟
          </h2>
          <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
            همین الان ثبت‌نام کنید و از تخفیف‌های ویژه بهره‌مند شوید
          </p>
          <Link
            to="/auth"
            className="clay-button inline-flex items-center gap-2 px-8 py-3 text-sm font-semibold"
          >
            ثبت‌نام رایگان
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSlider />
      <FeaturesSection />
      <CategoryShowcase />
      <FeaturedProducts />
      <NewestProducts />
      <CTASection />
      <LandingFooter />
    </div>
  );
}
