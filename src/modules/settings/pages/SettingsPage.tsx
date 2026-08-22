import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { Settings, Globe, Share2, CreditCard, Mail, MessageSquare, Palette, Shield, Database, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const sections = [
  { id: "general", label: "عمومی", icon: Settings },
  { id: "seo", label: "سئو و متاتگ‌ها", icon: Globe },
  { id: "social", label: "شبکه‌های اجتماعی", icon: Share2 },
  { id: "payment", label: "درگاه پرداخت", icon: CreditCard },
  { id: "email", label: "ایمیل و SMTP", icon: Mail },
  { id: "sms", label: "پیامک", icon: MessageSquare },
  { id: "colors", label: "رنگ‌بندی و ظاهر", icon: Palette },
  { id: "captcha", label: "کپچا و امنیت", icon: Shield },
  { id: "seed", label: "داده‌های تستی", icon: Database },
];

function SettingsForm({ section }: { section: string }) {
  const settings = useQuery(api.settings.getByCategory, { category: section });
  const setSetting = useMutation(api.settings.set);
  const seedAll = useMutation(api.seed.seedAll);
  const [values, setValues] = useState<Record<string, any>>({});
  const [isSeeding, setIsSeeding] = useState(false);

  const getVal = (key: string) => { const existing = settings?.find((s) => s.key === key); return values[key] ?? existing?.value ?? ""; };
  const handleSave = async (key: string, value: any) => { try { await setSetting({ key, value, category: section, isPublic: true }); toast.success("ذخیره شد."); } catch { toast.error("خطا در ذخیره‌سازی."); } };

  const handleSeed = async () => {
    setIsSeeding(true);
    try { const result = await seedAll(); toast.success(`داده‌های تستی با موفقیت ایجاد شدند! (${result.productsCreated} محصول)`); }
    catch (error: any) { toast.error(error.message || "خطا در ایجاد داده‌ها."); }
    finally { setIsSeeding(false); }
  };

  const Field = ({ label, placeholder, keyName }: { label: string; placeholder: string; keyName: string }) => (
    <div>
      <label className="text-sm text-muted-foreground mb-1 block">{label}</label>
      <div className="flex gap-2">
        <input value={getVal(keyName)} onChange={(e) => setValues({ ...values, [keyName]: e.target.value })} placeholder={placeholder} className="clay-input flex-1 p-3 text-sm outline-none" />
        <button onClick={() => handleSave(keyName, getVal(keyName))} className="clay-button px-4 py-2 text-sm font-semibold shrink-0">ذخیره</button>
      </div>
    </div>
  );

  const renderFields = () => {
    switch (section) {
      case "general": return <div className="space-y-4">
        <Field label="نام فروشگاه" placeholder="Clubinex Commerce" keyName="siteName" />
        <Field label="توضیحات فروشگاه" placeholder="فروشگاه آنلاین هوشمند..." keyName="siteDescription" />
        <Field label="شماره تماس" placeholder="۰۲۱-۱۲۳۴۵۶۷۸" keyName="sitePhone" />
        <Field label="ایمیل پشتیبانی" placeholder="support@clubinex.com" keyName="siteEmail" />
        <Field label="آدرس فروشگاه" placeholder="تهران، خیابان ولیعصر..." keyName="siteAddress" />
      </div>;
      case "seo": return <div className="space-y-4">
        <Field label="عنوان صفحه (Title)" placeholder="فروشگاه آنلاین Clubinex — بهترین قیمت‌ها" keyName="seoTitle" />
        <Field label="توضیحات متا (Description)" placeholder="توضیح کوتاه برای موتورهای جستجو..." keyName="seoDescription" />
        <Field label="کلمات کلیدی" placeholder="فروشگاه, آنلاین, خرید, تخفیف" keyName="seoKeywords" />
      </div>;
      case "social": return <div className="space-y-4">
        <Field label="آدرس اینستاگرام" placeholder="https://instagram.com/clubinex" keyName="instagram" />
        <Field label="آدرس تلگرام" placeholder="https://t.me/clubinex" keyName="telegram" />
        <Field label="شماره واتساپ" placeholder="۰۹۱۲۱۲۳۴۵۶۷" keyName="whatsapp" />
      </div>;
      case "captcha": return <div className="space-y-4">
        <div className="clay-surface p-4 flex items-center justify-between">
          <span className="text-sm font-medium">فعال‌سازی کپچا در صفحه ورود</span>
          <button onClick={() => handleSave("captchaEnabled", !getVal("captchaEnabled"))} className={`clay-icon flex h-8 w-12 items-center justify-center rounded-full transition-colors ${getVal("captchaEnabled") ? "bg-primary" : "bg-muted"}`}>
            <div className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${getVal("captchaEnabled") ? "translate-x-3" : "-translate-x-1"}`} />
          </button>
        </div>
      </div>;
      case "seed": return <div className="space-y-4">
        <div className="clay-card p-6 bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="clay-icon flex h-12 w-12 items-center justify-center bg-primary/10 text-primary"><Database className="h-6 w-6" /></div>
            <div>
              <h3 className="font-semibold">ایجاد داده‌های تستی</h3>
              <p className="text-sm text-muted-foreground">تمام بخش‌های فروشگاه را با داده نمونه پر کنید</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
            با کلیک روی دکمه زیر، داده‌های تستی زیر در فروشگاه ایجاد می‌شوند:
          </p>
          <ul className="text-sm text-muted-foreground space-y-1.5 mb-6 list-disc list-inside">
            <li>۱۰ محصول نمونه (موبایل، لپتاپ، پوشاک، لوازم جانبی، لوازم خانگی)</li>
            <li>۶ دسته‌بندی با ساختار درختی</li>
            <li>۵ برند (Samsung, Apple, Nike, Dell, Xiaomi)</li>
            <li>۳ کد تخفیف فعال</li>
            <li>۳ روش ارسال</li>
            <li>۵ نوتیفیکیشن نمونه</li>
            <li>۱ تیکت پشتیبانی با پاسخ</li>
            <li>۲ نوبت رزرو</li>
            <li>نقش‌های پیش‌فرض سیستم</li>
            <li>تنظیمات پیش‌فرض فروشگاه</li>
            <li>لاگ‌های فعالیت و لایسنس پرو</li>
          </ul>
          <button onClick={handleSeed} disabled={isSeeding} className="clay-button flex items-center gap-2 px-6 py-3 text-sm font-semibold">
            {isSeeding ? <><Loader2 className="h-4 w-4 animate-spin" /> در حال ایجاد داده‌ها...</> : <><Database className="h-4 w-4" /> ایجاد تمام داده‌های تستی</>}
          </button>
        </div>
      </div>;
      default: return <div className="space-y-4">
        <Field label="API Key" placeholder="کلید API سرویس" keyName="apiKey" />
        <Field label="API Secret" placeholder="رمز API سرویس" keyName="apiSecret" />
        <Field label="آدرس endpoint" placeholder="https://api.example.com" keyName="endpoint" />
      </div>;
    }
  };
  return <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="clay-card p-6">{renderFields()}</motion.div>;
}

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("general");
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold tracking-tight">تنظیمات فروشگاه</h1><p className="text-sm text-muted-foreground mt-0.5">پیکربندی بخش‌های مختلف Clubinex</p></div>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="clay-card p-3 space-y-0.5">
          {sections.map((s) => (
            <button key={s.id} onClick={() => setActiveSection(s.id)} className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${activeSection === s.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}>
              <s.icon className="h-4 w-4" />{s.label}
            </button>
          ))}
        </div>
        <div className="lg:col-span-3"><SettingsForm section={activeSection} /></div>
      </div>
    </div>
  );
}
