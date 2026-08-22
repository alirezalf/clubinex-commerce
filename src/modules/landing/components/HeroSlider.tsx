import { motion } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Link } from "react-router";

const slides = [
  {
    title: "فروشگاه آنلاین شما",
    subtitle: "بهترین محصولات با بهترین قیمت",
    description: "از جدیدترین محصولات دیدن کنید و خریدی لذت‌بخش داشته باشید",
    gradient: "from-[oklch(0.62_0.12_250)] to-[oklch(0.55_0.14_300)]",
  },
  {
    title: "تخفیف‌های ویژه",
    subtitle: "تا ۵۰٪ تخفیف روی محصولات منتخب",
    description: " فرصت را از دست ندهید، همین الان خرید کنید",
    gradient: "from-[oklch(0.65_0.15_330)] to-[oklch(0.60_0.12_280)]",
  },
  {
    title: "ارسال سریع",
    subtitle: "تحویل در کوتاه‌ترین زمان ممکن",
    description: "ارسال به سراسر کشور با بهترین روش‌ها",
    gradient: "from-[oklch(0.60_0.14_160)] to-[oklch(0.55_0.12_200)]",
  },
];

export function HeroSlider() {
  return (
    <section className="relative overflow-hidden py-20 px-4">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 md:grid-cols-2 items-center">
          {/* Left: Text */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="clay-card p-8 md:p-10">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium text-primary">جدیدترین محصولات</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-4">
                {slides[0].title}
              </h1>
              <p className="text-xl text-primary font-semibold mb-3">
                {slides[0].subtitle}
              </p>
              <p className="text-muted-foreground mb-6">
                {slides[0].description}
              </p>
              <Link
                to="/auth"
                className="clay-button inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold"
              >
                شروع خرید
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>

          {/* Right: Visual cards */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid grid-cols-2 gap-4"
          >
            {slides.map((slide, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.15 }}
                className={`clay-card p-6 ${i === 0 ? "col-span-2" : ""} bg-gradient-to-br ${slide.gradient} text-white`}
              >
                <p className="text-xs opacity-80 mb-1">{slide.subtitle}</p>
                <h3 className={`font-bold ${i === 0 ? "text-xl" : "text-sm"}`}>
                  {slide.title}
                </h3>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
