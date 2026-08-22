import { motion } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Link } from "react-router";

const slides = [
  {
    title: "خرید هوشمند، زندگی آسان‌تر",
    subtitle: "محصولات باکیفیت، قیمت مناسب",
    description: "کالاهای مورد علاقه‌تان را کشف کنید و تجربه خریدی متفاوت داشته باشید.",
    gradient: "from-[oklch(0.55_0.14_260)] to-[oklch(0.48_0.16_300)]",
  },
  {
    title: "پیشنهادهای ویژه هر روز",
    subtitle: "تا ۵۰٪ تخفیف روی انتخاب‌های برتر",
    description: " فرصت‌ها محدودند — همین حالا سر بزنید.",
    gradient: "from-[oklch(0.60_0.16_340)] to-[oklch(0.55_0.14_280)]",
  },
  {
    title: "ارسال سریع به سراسر کشور",
    subtitle: "از ثبت سفارش تا تحویل، همه‌چیز تحت کنترل شماست",
    description: "پیگیری لحظه‌ای سفارش و تضمین سلامت کالا.",
    gradient: "from-[oklch(0.55_0.14_160)] to-[oklch(0.50_0.12_200)]",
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
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-xs font-semibold text-primary tracking-wide uppercase">پیشنهاد ویژه</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold leading-tight mb-3 tracking-tight">
                {slides[0].title}
              </h1>
              <p className="text-lg text-primary font-semibold mb-2">
                {slides[0].subtitle}
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                {slides[0].description}
              </p>
              <Link
                to="/products"
                className="clay-button inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold"
              >
                شروع گشت‌وگذار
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
                className={`clay-card p-5 ${i === 0 ? "col-span-2" : ""} bg-gradient-to-br ${slide.gradient} text-white`}
              >
                <p className="text-[11px] opacity-80 mb-1">{slide.subtitle}</p>
                <h3 className={`font-bold ${i === 0 ? "text-lg" : "text-sm"}`}>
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
