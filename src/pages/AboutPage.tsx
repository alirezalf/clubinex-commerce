import { Link } from "react-router";
import { ArrowRight, Mail, Phone, MapPin, Shield, Truck, Headphones, CreditCard } from "lucide-react";
import { SEO } from "@/components/SEO";

export default function AboutPage() {
  return (
    <>
      <SEO title="درباره ما | فروشگاه" description="آشنایی با تیم و اهداف فروشگاه" />

    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-background/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-lg font-bold">Clubinex Commerce</Link>
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
            <ArrowRight className="h-4 w-4" /> بازگشت به خانه
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="py-16 bg-gradient-to-br from-primary/5 to-accent/5">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">درباره Clubinex Commerce</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            فروشگاه اینترنتی هوشمند با تجربه خریدی ساده، سریع و لذت‌بخش
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="py-16 container mx-auto px-4">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-2xl font-bold">داستان ما</h2>
          <p className="text-muted-foreground leading-relaxed">
            Clubinex Commerce با هدف ایجاد تجربه خرید آنلاین متفاوت برای کاربران ایرانی تأسیس شد.
            ما باور داریم که خرید آنلاین باید ساده، امن و لذت‌بخش باشد.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            تیم ما متشکل از متخصصان حوزه فناوری و تجارت الکترونیک است که با استفاده از جدیدترین
            تکنولوژی‌ها، بهترین تجربه ممکن را برای مشتریان خود فراهم می‌کنند.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "۱۰,۰۰۰+", label: "محصول متنوع" },
              { value: "۵۰,۰۰۰+", label: "مشتری راضی" },
              { value: "۹۹.۹٪", label: "رضایت از خدمات" },
              { value: "۲۴/۷", label: "پشتیبانی" },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-3xl font-bold text-primary">{s.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Shield, title: "خرید امن", desc: "پرداخت امن و محافظت از اطلاعات شخصی شما" },
            { icon: Truck, title: "ارسال سریع", desc: "ارسال سریع و مطمئن به سراسر کشور" },
            { icon: Headphones, title: "پشتیبانی ۲۴/۷", desc: "تیم پشتیبانی ما همواره آماده کمک است" },
            { icon: CreditCard, title: "پرداخت آسان", desc: "پرداخت از طریق کلیه کارت‌های بانکی" },
          ].map((f) => (
            <div key={f.title} className="clay-card p-6 text-center space-y-3">
              <div className="flex justify-center">
                <div className="clay-icon flex h-12 w-12 items-center justify-center bg-primary/10 text-primary">
                  <f.icon className="h-6 w-6" />
                </div>
              </div>
              <h3 className="font-semibold">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold mb-8">ارتباط با ما</h2>
          <div className="flex flex-wrap justify-center gap-8">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Mail className="h-4 w-4" />
              <span>support@clubinex.com</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Phone className="h-4 w-4" />
              <span dir="ltr">+98 21 1234 5678</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>تهران، خیابان ولیعصر</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} Clubinex Commerce. تمامی حقوق محفوظ است.</p>
      </footer>
    </div>
    </>
  );
}
