import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import {
  Settings, Globe, Share2, CreditCard, Mail, MessageSquare, Palette,
  Shield, Database, Loader2, Check, Crown, Key, Lock, Truck, FileText,
  Type, Bell, ChevronLeft, Search, Save, Eye, EyeOff, Zap,
  CreditCard as PaymentIcon, Send, Phone, CalendarClock, Hash
} from "lucide-react";
import { THEME_PRESETS, applyTheme, getCurrentTheme } from "@/config/themes";

/* ═══════════════════════════════════════════════════════════════
 *  تنظیمات فروشگاه — بازطراحی حرفه‌ای و مدرن
 *  طراحی: پاستیلی، مینیمال، حرفه‌ای
 * ═══════════════════════════════════════════════════════════════ */

// ── گروه‌بندی بخش‌ها ──
const SECTION_GROUPS = [
  {
    label: "عمومی",
    items: [
      { id: "general", label: "عمومی", icon: Settings, desc: "نام سایت، اطلاعات تماس" },
      { id: "seo", label: "سئو", icon: Globe, desc: "متاتگ‌ها و بهینه‌سازی" },
      { id: "social", label: "شبکه‌های اجتماعی", icon: Share2, desc: "لینک‌های اجتماعی" },
    ],
  },
  {
    label: "ظاهر",
    items: [
      { id: "themes", label: "تم و رنگ‌بندی", icon: Palette, desc: "قالب و رنگ سایت" },
      { id: "font", label: "فونت", icon: Type, desc: "فونت و اندازه متن" },
    ],
  },
  {
    label: "فروش",
    items: [
      { id: "payment", label: "درگاه پرداخت", icon: CreditCard, desc: "تنظیمات پرداخت آنلاین" },
      { id: "shipping", label: "ارسال و حمل", icon: Truck, desc: "روش‌های ارسال" },
      { id: "tax", label: "مالیات", icon: Hash, desc: "نرخ مالیات و عوارض" },
    ],
  },
  {
    label: "ارتباطات",
    items: [
      { id: "email", label: "ایمیل (SMTP)", icon: Mail, desc: "سرور ایمیل" },
      { id: "sms", label: "پیامک", icon: Phone, desc: "پنل اس‌ام‌اس" },
      { id: "notifications", label: "اعلانات", icon: Bell, desc: "نوتیفیکیشن‌ها" },
    ],
  },
  {
    label: "امنیت",
    items: [
      { id: "captcha", label: "کپچا", icon: Shield, desc: "محافظت از فرم‌ها" },
      { id: "lockscreen", label: "قفل صفحه", icon: Lock, desc: "قفل خودکار" },
      { id: "license", label: "لایسنس", icon: Key, desc: "مدیریت مجوز" },
    ],
  },
  {
    label: "ابزار",
    items: [
      { id: "seed", label: "داده‌های تستی", icon: Database, desc: "ایجاد نمونه" },
    ],
  },
];

// ── کامپوننت‌های UI بازطراحی شده ──

/** ورودی مدرن با لیبل و پلاس‌هولدر */
function Field({
  label,
  placeholder,
  value,
  onChange,
  type = "text",
  icon: Icon,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="group">
      <label className="block text-xs font-medium text-muted-foreground mb-1.5 group-focus-within:text-primary transition-colors">
        {label}
      </label>
      <div
        className={`relative flex items-center rounded-xl border bg-card transition-all duration-200 ${
          focused
            ? "border-primary/40 ring-2 ring-primary/10 shadow-sm"
            : "border-border hover:border-border/80"
        }`}
      >
        {Icon && (
          <div className="pr-3 pl-1">
            <Icon className="h-4 w-4 text-muted-foreground/60" />
          </div>
        )}
        <input
          type={isPassword && !showPassword ? "password" : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className="flex-1 bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground/40"
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="pr-3 text-muted-foreground/50 hover:text-muted-foreground transition-colors"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
    </div>
  );
}

/** سوئیچ مدرن */
function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className="w-full flex items-center justify-between gap-4 p-3.5 rounded-xl bg-card border border-border hover:border-border/80 transition-all group"
    >
      <div className="text-right">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && <p className="text-[11px] text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <div
        className={`relative h-6 w-11 rounded-full transition-colors duration-200 shrink-0 ${
          checked ? "bg-primary" : "bg-muted"
        }`}
      >
        <div
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? "translate-x-[22px]" : "translate-x-0.5"
          }`}
        />
      </div>
    </button>
  );
}

/** سلکت مدرن */
function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-muted-foreground mb-1.5">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border bg-card px-3 py-2.5 text-sm outline-none border-border focus:border-primary/40 focus:ring-2 focus:ring-primary/10 transition-all appearance-none cursor-pointer"
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "12px center" }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

/** دکمه ذخیره زیبا */
function SaveButton({ onClick, loading }: { onClick: () => void; loading?: boolean }) {
  return (
    <div className="sticky bottom-0 bg-background/80 backdrop-blur-sm border-t pt-4 mt-6 -mx-6 px-6 pb-0">
      <button
        onClick={onClick}
        disabled={loading}
        className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        ذخیره تنظیمات
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
 *  فرم هر بخش تنظیمات
 * ═══════════════════════════════════════════════════════════════ */
function SettingsForm({ section }: { section: string }) {
  const settings = useQuery(api.settings.getByCategory, { category: section });
  const setSetting = useMutation(api.settings.set);
  const seedAll = useMutation(api.seed.seedAll);
  const clearAll = useMutation(api.seed.clearAll);
  const makeAdmin = useMutation(api.users.makeAdmin);
  const [values, setValues] = useState<Record<string, any>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isMakingAdmin, setIsMakingAdmin] = useState(false);
  const [activeTheme, setActiveTheme] = useState(getCurrentTheme());

  const getVal = (key: string) => {
    const existing = settings?.find((s) => s.key === key);
    return values[key] ?? existing?.value ?? "";
  };

  const setVal = (key: string, value: any) => setValues((prev) => ({ ...prev, [key]: value }));

  /** ذخیره تمام فیلدهای این بخش */
  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      for (const [key, value] of Object.entries(values)) {
        await setSetting({ key, value, category: section, isPublic: true });
      }
      toast.success("تنظیمات با موفقیت ذخیره شد.");
    } catch {
      toast.error("خطا در ذخیره‌سازی.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleThemeChange = (themeId: string) => {
    applyTheme(themeId);
    setActiveTheme(themeId);
    toast.success("تم با موفقیت تغییر کرد.");
  };

  const renderFields = () => {
    switch (section) {
      // ── عمومی ──
      case "general":
        return (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 p-5 border border-primary/10">
              <h3 className="font-semibold text-sm mb-1">اطلاعات فروشگاه</h3>
              <p className="text-xs text-muted-foreground">اطلاعات اصلی فروشگاه خود را تنظیم کنید.</p>
            </div>
            <Field label="نام فروشگاه" placeholder="Clubinex Commerce" value={getVal("siteName")} onChange={(v) => setVal("siteName", v)} icon={Settings} />
            <Field label="توضیحات فروشگاه" placeholder="فروشگاه آنلاین هوشمند..." value={getVal("siteDescription")} onChange={(v) => setVal("siteDescription", v)} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="شماره تماس" placeholder="۰۲۱-۱۲۳۴۵۶۷۸" value={getVal("sitePhone")} onChange={(v) => setVal("sitePhone", v)} icon={Phone} />
              <Field label="ایمیل پشتیبانی" placeholder="support@clubinex.com" value={getVal("siteEmail")} onChange={(v) => setVal("siteEmail", v)} icon={Mail} />
            </div>
            <Field label="آدرس فروشگاه" placeholder="تهران، خیابان ولیعصر..." value={getVal("siteAddress")} onChange={(v) => setVal("siteAddress", v)} />
            <SaveButton onClick={handleSaveAll} loading={isSaving} />
          </div>
        );

      // ── سئو ──
      case "seo":
        return (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 p-5 border border-emerald-200/50">
              <h3 className="font-semibold text-sm mb-1">بهینه‌سازی موتورهای جستجو</h3>
              <p className="text-xs text-muted-foreground">متاتگ‌ها و تنظیمات SEO برای هر صفحه.</p>
            </div>
            <Field label="عنوان صفحه (Title)" placeholder="فروشگاه آنلاین Clubinex — بهترین قیمت‌ها" value={getVal("seoTitle")} onChange={(v) => setVal("seoTitle", v)} icon={Globe} />
            <Field label="توضیحات متا (Description)" placeholder="توضیح کوتاه برای موتورهای جستجو..." value={getVal("seoDescription")} onChange={(v) => setVal("seoDescription", v)} />
            <Field label="کلمات کلیدی" placeholder="فروشگاه, آنلاین, خرید, تخفیف" value={getVal("seoKeywords")} onChange={(v) => setVal("seoKeywords", v)} />
            <SaveButton onClick={handleSaveAll} loading={isSaving} />
          </div>
        );

      // ── شبکه‌های اجتماعی ──
      case "social":
        return (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 p-5 border border-blue-200/50">
              <h3 className="font-semibold text-sm mb-1">شبکه‌های اجتماعی</h3>
              <p className="text-xs text-muted-foreground">لینک‌های صفحات اجتماعی فروشگاه.</p>
            </div>
            <Field label="آدرس اینستاگرام" placeholder="https://instagram.com/clubinex" value={getVal("instagram")} onChange={(v) => setVal("instagram", v)} icon={Share2} />
            <Field label="آدرس تلگرام" placeholder="https://t.me/clubinex" value={getVal("telegram")} onChange={(v) => setVal("telegram", v)} icon={Send} />
            <Field label="شماره واتساپ" placeholder="۰۹۱۲۱۲۳۴۵۶۷" value={getVal("whatsapp")} onChange={(v) => setVal("whatsapp", v)} icon={Phone} />
            <SaveButton onClick={handleSaveAll} loading={isSaving} />
          </div>
        );

      // ── تم و رنگ‌بندی ──
      case "themes":
        return (
          <div className="space-y-6">
            <div className="rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50 p-5 border border-violet-200/50">
              <h3 className="font-semibold text-sm mb-1">انتخاب تم فروشگاه</h3>
              <p className="text-xs text-muted-foreground">یکی از تم‌های حرفه‌ای زیر را انتخاب کنید. رنگ‌بندی سراسر سایت تغییر خواهد کرد.</p>
            </div>

            {/* گرید تم‌ها */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {THEME_PRESETS.map((theme) => {
                const isActive = activeTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    onClick={() => handleThemeChange(theme.id)}
                    className={`group relative rounded-2xl border-2 overflow-hidden transition-all duration-300 text-left ${
                      isActive
                        ? "border-primary shadow-lg shadow-primary/10 scale-[1.02]"
                        : "border-border/50 hover:border-border hover:shadow-md"
                    }`}
                  >
                    {/* پیش‌نمایش رنگ */}
                    <div className="h-24 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${theme.preview}, ${theme.accentPreview})` }}>
                      {isActive && (
                        <div className="absolute inset-0 bg-white/20 flex items-center justify-center">
                          <div className="bg-white rounded-full p-1.5 shadow-lg">
                            <Check className="h-4 w-4 text-primary" />
                          </div>
                        </div>
                      )}
                      {/* نوار رنگ پایین */}
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/30" />
                    </div>
                    {/* اطلاعات تم */}
                    <div className="p-3 bg-card">
                      <p className="text-sm font-semibold leading-tight">{theme.nameFa}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{theme.name}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl bg-muted/30 border p-4 flex items-start gap-3">
              <Zap className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                تم انتخابی در مرورگر شما ذخیره می‌شود. برای اعمال تم سراسری فروشگاه، دکمه ذخیره را بزنید.
              </p>
            </div>
            <SaveButton onClick={handleSaveAll} loading={isSaving} />
          </div>
        );

      // ── درگاه پرداخت ──
      case "payment":
        return (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 p-5 border border-amber-200/50">
              <h3 className="font-semibold text-sm mb-1">درگاه‌های پرداخت بانکی</h3>
              <p className="text-xs text-muted-foreground">کلید API درگاه‌های پرداخت را وارد کنید. فقط درگاه‌های فعال تنظیم شوند.</p>
            </div>

            {/* زرین‌پال */}
            <div className="rounded-xl border bg-card p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center"><CreditCard className="h-4 w-4 text-blue-500" /></div>
                <div><p className="text-sm font-semibold">زرین‌پال</p><p className="text-[10px] text-muted-foreground">پرداخت آنلاین از درگاه زرین‌پال</p></div>
              </div>
              <Field label="Merchant ID" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" value={getVal("zarinpal_merchant")} onChange={(v) => setVal("zarinpal_merchant", v)} />
            </div>

            {/* پی‌پینگ */}
            <div className="rounded-xl border bg-card p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-green-500/10 flex items-center justify-center"><CreditCard className="h-4 w-4 text-green-500" /></div>
                <div><p className="text-sm font-semibold">پی‌پینگ</p><p className="text-[10px] text-muted-foreground">درگاه پرداخت پی‌پینگ</p></div>
              </div>
              <Field label="توکن (Token)" placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" value={getVal("payping_token")} onChange={(v) => setVal("payping_token", v)} />
            </div>

            {/* سامان */}
            <div className="rounded-xl border bg-card p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-purple-500/10 flex items-center justify-center"><CreditCard className="h-4 w-4 text-purple-500" /></div>
                <div><p className="text-sm font-semibold">سامان کیان</p><p className="text-[10px] text-muted-foreground">درگاه پرداخت سامان</p></div>
              </div>
              <Field label="مرچنت کد" placeholder="Terminal ID" value={getVal("saman_merchant")} onChange={(v) => setVal("saman_merchant", v)} />
            </div>

            {/* پاسارگاد */}
            <div className="rounded-xl border bg-card p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-teal-500/10 flex items-center justify-center"><CreditCard className="h-4 w-4 text-teal-500" /></div>
                <div><p className="text-sm font-semibold">پاسارگاد</p><p className="text-[10px] text-muted-foreground">درگاه پرداخت بانک پاسارگاد</p></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="کد پذیرنده" placeholder="Merchant Code" value={getVal("pasargad_merchant")} onChange={(v) => setVal("pasargad_merchant", v)} />
                <Field label="کد ترمینال" placeholder="Terminal Code" value={getVal("pasargad_terminal")} onChange={(v) => setVal("pasargad_terminal", v)} />
              </div>
            </div>

            {/* ملت */}
            <div className="rounded-xl border bg-card p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-red-500/10 flex items-center justify-center"><CreditCard className="h-4 w-4 text-red-500" /></div>
                <div><p className="text-sm font-semibold">بانک ملت</p><p className="text-[10px] text-muted-foreground">درگاه پرداخت بانک ملت</p></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="شماره ترمینال" placeholder="Terminal ID" value={getVal("mellat_terminal")} onChange={(v) => setVal("mellat_terminal", v)} />
                <Field label="نام کاربری" placeholder="Username" value={getVal("mellat_username")} onChange={(v) => setVal("mellat_username", v)} />
              </div>
              <Field label="رمز عبور" type="password" placeholder="••••••••" value={getVal("mellat_password")} onChange={(v) => setVal("mellat_password", v)} />
            </div>

            {/* بازگشت */}
            <div className="rounded-xl border bg-card p-4 space-y-3">
              <p className="text-sm font-semibold">صفحه بازگشت از درگاه</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="آدرس بازگشت موفق" placeholder="/payment/return?status=success" value={getVal("payment_return_success")} onChange={(v) => setVal("payment_return_success", v)} />
                <Field label="آدرس بازگشت ناموفق" placeholder="/payment/return?status=failed" value={getVal("payment_return_failed")} onChange={(v) => setVal("payment_return_failed", v)} />
              </div>
            </div>
            <SaveButton onClick={handleSaveAll} loading={isSaving} />
          </div>
        );

      // ── ایمیل ──
      case "email":
        return (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-rose-50 to-pink-50 p-5 border border-rose-200/50">
              <h3 className="font-semibold text-sm mb-1">تنظیمات ایمیل (SMTP)</h3>
              <p className="text-xs text-muted-foreground">اتصال به سرور ایمیل برای ارسال اعلانات.</p>
            </div>
            <Field label="SMTP Host" placeholder="smtp.gmail.com" value={getVal("smtp_host")} onChange={(v) => setVal("smtp_host", v)} icon={Mail} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="SMTP Port" placeholder="587" value={getVal("smtp_port")} onChange={(v) => setVal("smtp_port", v)} />
              <Field label="ایمیل فرستنده" placeholder="noreply@clubinex.com" value={getVal("smtp_from")} onChange={(v) => setVal("smtp_from", v)} />
            </div>
            <Field label="نام کاربری" placeholder="email@example.com" value={getVal("smtp_user")} onChange={(v) => setVal("smtp_user", v)} />
            <Field label="رمز عبور" type="password" placeholder="••••••••" value={getVal("smtp_pass")} onChange={(v) => setVal("smtp_pass", v)} />
            <SaveButton onClick={handleSaveAll} loading={isSaving} />
          </div>
        );

      // ── پیامک ──
      case "sms":
        return (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-cyan-50 to-sky-50 p-5 border border-cyan-200/50">
              <h3 className="font-semibold text-sm mb-1">تنظیمات پنل پیامکی</h3>
              <p className="text-xs text-muted-foreground">اتصال به پنل‌های پیامکی (کاوه‌نگار، فراز و...).</p>
            </div>
            <Field label="API Key" placeholder="کلید API پنل پیامک" value={getVal("sms_api_key")} onChange={(v) => setVal("sms_api_key", v)} icon={Key} />
            <Field label="شماره ارسال کننده" placeholder="۱۰۰۰۰۰۰۰۰" value={getVal("sms_sender")} onChange={(v) => setVal("sms_sender", v)} icon={Phone} />
            <Field label="آدرس API" placeholder="https://api.kavenegar.com/v1/..." value={getVal("sms_endpoint")} onChange={(v) => setVal("sms_endpoint", v)} icon={Send} />
            <SaveButton onClick={handleSaveAll} loading={isSaving} />
          </div>
        );

      // ── اعلانات ──
      case "notifications":
        return (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-indigo-50 to-blue-50 p-5 border border-indigo-200/50">
              <h3 className="font-semibold text-sm mb-1">تنظیمات اعلانات</h3>
              <p className="text-xs text-muted-foreground">نحوه ارسال اعلانات به کاربران و تیم فروش.</p>
            </div>
            <Toggle checked={getVal("notifEmail") !== false} onChange={() => setVal("notifEmail", getVal("notifEmail") === false ? true : false)} label="اعلان ایمیلی" description="ارسال ایمیل هنگام ثبت سفارش و تغییر وضعیت" />
            <Toggle checked={getVal("notifSms") !== false} onChange={() => setVal("notifSms", getVal("notifSms") === false ? true : false)} label="اعلان پیامکی" description="ارسال SMS هنگام ثبت سفارش و تغییر وضعیت" />
            <Toggle checked={getVal("notifSales") !== false} onChange={() => setVal("notifSales", getVal("notifSales") === false ? true : false)} label="اعلان به تیم فروش" description="اطلاع‌رسانی سفارش جدید به ادمین‌ها" />
            <Toggle checked={getVal("notifLowStock") !== false} onChange={() => setVal("notifLowStock", getVal("notifLowStock") === false ? true : false)} label="هشدار موجودی کم" description="اعلان خودکار هنگام کم شدن موجودی محصولات" />
            <Toggle checked={getVal("notifPriceOld") !== false} onChange={() => setVal("notifPriceOld", getVal("notifPriceOld") === false ? true : false)} label="هشدار قیمت بروز نشده" description="اعلان محصولاتی که بیش از ۳۰ روز قیمتشان بروز نشده" />
            <SaveButton onClick={handleSaveAll} loading={isSaving} />
          </div>
        );

      // ── کپچا ──
      case "captcha":
        return (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-green-50 p-5 border border-emerald-200/50">
              <h3 className="font-semibold text-sm mb-1">کپچا و محافظت</h3>
              <p className="text-xs text-muted-foreground">فعال‌سازی کپچا برای محافظت از فرم‌های ورود.</p>
            </div>
            <Toggle checked={getVal("captchaEnabled") === true} onChange={() => setVal("captchaEnabled", getVal("captchaEnabled") === true ? false : true)} label="فعال‌سازی کپچا" description="نمایش کپچا در صفحه ورود برای جلوگیری از ربات‌ها" />
            <SaveButton onClick={handleSaveAll} loading={isSaving} />
          </div>
        );

      // ── قفل صفحه ──
      case "lockscreen":
        return (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-gray-100 p-5 border border-slate-200/50">
              <h3 className="font-semibold text-sm mb-1">قفل خودکار صفحه</h3>
              <p className="text-xs text-muted-foreground">پس از مدت زمان مشخص بدون فعالیت، صفحه قفل می‌شود.</p>
            </div>
            <Toggle checked={getVal("lockscreenEnabled") !== false} onChange={() => setVal("lockscreenEnabled", getVal("lockscreenEnabled") === false ? true : false)} label="فعال‌سازی قفل خودکار" description="قفل شدن خودکار صفحه پس از بدون فعالیت ماندن" />
            <Field label="زمان قفل (دقیقه)" placeholder="10" value={getVal("lockscreenTimeout") || "10"} onChange={(v) => setVal("lockscreenTimeout", v)} icon={CalendarClock} />
            <SaveButton onClick={handleSaveAll} loading={isSaving} />
          </div>
        );

      // ── مالیات ──
      case "tax":
        return (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 p-5 border border-orange-200/50">
              <h3 className="font-semibold text-sm mb-1">مالیات و عوارض</h3>
              <p className="text-xs text-muted-foreground">درصد مالیات بر ارزش افزوده روی سفارشات.</p>
            </div>
            <Field label="درصد مالیات بر ارزش افزوده (%)" placeholder="9" value={getVal("taxRate")} onChange={(v) => setVal("taxRate", v)} icon={Hash} />
            <Field label="مالیات ارسال (%)" placeholder="0" value={getVal("shippingTaxRate")} onChange={(v) => setVal("shippingTaxRate", v)} icon={Truck} />
            <div className="rounded-xl bg-muted/30 border p-4 flex items-start gap-3">
              <Zap className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">مالیات به صورت خودکار روی جمع کل سفارش اعمال می‌شود. نرخ پیش‌فرض ۹٪ است.</p>
            </div>
            <SaveButton onClick={handleSaveAll} loading={isSaving} />
          </div>
        );

      // ── فونت ──
      case "font":
        return (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-fuchsia-50 to-pink-50 p-5 border border-fuchsia-200/50">
              <h3 className="font-semibold text-sm mb-1">تنظیمات فونت</h3>
              <p className="text-xs text-muted-foreground">فونت پیش‌فرض و اندازه متن سایت را انتخاب کنید.</p>
            </div>
            <Select
              label="فونت اصلی سایت"
              value={getVal("fontFamily") || "Vazirmatn"}
              onChange={(v) => setVal("fontFamily", v)}
              options={[
                { value: "Vazirmatn", label: "وزیرمتن (Vazirmatn)" },
                { value: "IRANSans", label: "ایران‌سنس (IRANSans)" },
                { value: "YekanBakh", label: "یکان‌بخ (Yekan Bakh)" },
                { value: "Shabnam", label: "شبنم (Shabnam)" },
                { value: "Tahoma", label: "تاهوما (Tahoma)" },
                { value: "system-ui", label: "سیستم (System UI)" },
              ]}
            />
            <Field label="اندازه فونت پایه (پیکسل)" placeholder="14" value={getVal("fontSize")} onChange={(v) => setVal("fontSize", v)} icon={Type} />
            <SaveButton onClick={handleSaveAll} loading={isSaving} />
          </div>
        );

      // ── لایسنس ──
      case "license":
        return <LicenseSettings />;

      // ── ارسال ──
      case "shipping":
        return (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-50 p-5 border border-teal-200/50">
              <h3 className="font-semibold text-sm mb-1">تنظیمات ارسال</h3>
              <p className="text-xs text-muted-foreground">هزینه و روش‌های ارسال محصولات.</p>
            </div>
            <Field label="هزینه ارسال پایه (تومان)" placeholder="0" value={getVal("baseShippingCost")} onChange={(v) => setVal("baseShippingCost", v)} icon={Truck} />
            <Field label="هزینه ارسال هر کیلو (تومان)" placeholder="0" value={getVal("perKgShippingCost")} onChange={(v) => setVal("perKgShippingCost", v)} icon={Truck} />
            <Field label="ارسال رایگان از مبلغ (تومان)" placeholder="500000" value={getVal("freeShippingThreshold")} onChange={(v) => setVal("freeShippingThreshold", v)} icon={Zap} />
            <SaveButton onClick={handleSaveAll} loading={isSaving} />
          </div>
        );

      // ── داده‌های تستی ──
      case "seed":
        return (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 p-5 border border-primary/10">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center"><Database className="h-5 w-5 text-primary" /></div>
                <div>
                  <h3 className="font-semibold text-sm">داده‌های تستی</h3>
                  <p className="text-xs text-muted-foreground">ایجاد یا حذف داده‌های نمونه در فروشگاه</p>
                </div>
              </div>
            </div>

            {/* ایجاد */}
            <div className="rounded-xl border bg-card p-5 space-y-3">
              <p className="text-sm font-medium">ایجاد داده‌های نمونه</p>
              <ul className="text-xs text-muted-foreground space-y-1 leading-relaxed">
                <li>• ۱۰ محصول نمونه (موبایل، لپتاپ، پوشاک، لوازم جانبی)</li>
                <li>• ۶ دسته‌بندی با ساختار درختی</li>
                <li>• ۵ برند، ۳ کد تخفیف، ۳ روش ارسال</li>
                <li>• نوتیفیکیشن، تیکت، رزرو، نقش‌ها و تنظیمات پیش‌فرض</li>
              </ul>
              <button
                onClick={async () => {
                  setIsSeeding(true);
                  try {
                    const result = await seedAll();
                    toast.success(`داده‌های تستی ایجاد شدند! (${result.productsCreated} محصول)`);
                  } catch (error: any) {
                    toast.error(error.message || "خطا در ایجاد داده‌ها.");
                  } finally {
                    setIsSeeding(false);
                  }
                }}
                disabled={isSeeding}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isSeeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
                {isSeeding ? "در حال ایجاد..." : "ایجاد تمام داده‌های تستی"}
              </button>
            </div>

            {/* پاک کردن */}
            <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-5 space-y-3">
              <p className="text-sm font-medium text-destructive">پاک کردن دیتابیس</p>
              <p className="text-xs text-muted-foreground">تمام داده‌های تستی (محصولات، سفارشات، تخفیف‌ها) پاک می‌شوند. کاربران حفظ می‌شوند.</p>
              <button
                onClick={async () => {
                  if (!confirm("⚠️ هشدار: تمام داده‌های تستی پاک خواهند شد. آیا اطمینان دارید؟")) return;
                  setIsClearing(true);
                  try { await clearAll(); toast.success("دیتابیس با موفقیت پاک شد."); }
                  catch (error: any) { toast.error(error.message || "خطا در پاک کردن."); }
                  finally { setIsClearing(false); }
                }}
                disabled={isClearing}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-destructive text-white text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isClearing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
                {isClearing ? "در حال پاک کردن..." : "پاک کردن تمام داده‌ها"}
              </button>
            </div>

            {/* تبدیل به ادمین */}
            <div className="rounded-xl border bg-amber-50/50 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-amber-500" />
                <p className="text-sm font-medium">تبدیل به ادمین</p>
              </div>
              <p className="text-xs text-muted-foreground">در مرحله توسعه، خود را ادمین کنید تا به همه بخش‌ها دسترسی داشته باشید.</p>
              <button
                onClick={async () => {
                  setIsMakingAdmin(true);
                  try { await makeAdmin(); toast.success("شما اکنون ادمین هستید!"); }
                  catch (error: any) { toast.error(error.message || "خطا."); }
                  finally { setIsMakingAdmin(false); }
                }}
                disabled={isMakingAdmin}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 text-white text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isMakingAdmin ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crown className="h-4 w-4" />}
                {isMakingAdmin ? "..." : "تبدیل به ادمین"}
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const currentSection = SECTION_GROUPS.flatMap((g) => g.items).find((s) => s.id === section);

  return (
    <div className="space-y-4">
      {/* هدر بخش */}
      <div className="flex items-center gap-3">
        {currentSection && (
          <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <currentSection.icon className="h-4.5 w-4.5 text-primary" />
          </div>
        )}
        <div>
          <h2 className="text-lg font-bold">{currentSection?.label || section}</h2>
          <p className="text-xs text-muted-foreground">{currentSection?.desc}</p>
        </div>
      </div>
      {renderFields()}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
 *  صفحه لایسنس
 * ═══════════════════════════════════════════════════════════════ */
function LicenseSettings() {
  const licenses = useQuery(api.settings.listLicenses);
  const createLicense = useMutation(api.settings.createLicense);
  const [key, setKey] = useState("");
  const [type, setType] = useState<"monthly" | "yearly" | "permanent">("permanent");

  const handleCreate = async () => {
    if (!key.trim()) { toast.error("کلید لایسنس را وارد کنید."); return; }
    try {
      const expiryDate = type === "permanent" ? undefined : Date.now() + (type === "monthly" ? 30 : 365) * 86400000;
      await createLicense({ key: key.trim(), type, expiryDate, isActive: true, features: { products: true, orders: true, tickets: true, chat: true, reports: true, emailTemplates: true, bookings: true, brands: true, settings: true, discounts: true, shipping: true, roles: true } });
      toast.success("لایسنس ایجاد شد.");
      setKey("");
    } catch { toast.error("خطا در ایجاد لایسنس."); }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50 p-5 border border-violet-200/50">
        <h3 className="font-semibold text-sm mb-1">مدیریت لایسنس</h3>
        <p className="text-xs text-muted-foreground">ایجاد و مدیریت لایسنس‌های فعال.</p>
      </div>

      {/* ایجاد لایسنس */}
      <div className="rounded-xl border bg-card p-4 space-y-3">
        <p className="text-sm font-medium">ایجاد لایسنس جدید</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input value={key} onChange={(e) => setKey(e.target.value)} placeholder="کلید لایسنس" className="rounded-xl border bg-background px-3 py-2.5 text-sm outline-none font-mono border-border focus:border-primary/40 focus:ring-2 focus:ring-primary/10 transition-all" />
          <select value={type} onChange={(e) => setType(e.target.value as any)} className="rounded-xl border bg-background px-3 py-2.5 text-sm outline-none border-border focus:border-primary/40 transition-all">
            <option value="permanent">دائمی</option>
            <option value="yearly">سالانه</option>
            <option value="monthly">ماهانه</option>
          </select>
          <button onClick={handleCreate} className="flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground px-4 py-2.5 text-sm font-semibold hover:opacity-90 transition-opacity">
            <Key className="h-4 w-4" /> ایجاد
          </button>
        </div>
      </div>

      {/* لیست لایسنس‌ها */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="p-3 text-right text-xs font-medium text-muted-foreground">کلید</th>
              <th className="p-3 text-center text-xs font-medium text-muted-foreground">نوع</th>
              <th className="p-3 text-center text-xs font-medium text-muted-foreground">انقضا</th>
              <th className="p-3 text-center text-xs font-medium text-muted-foreground">وضعیت</th>
            </tr>
          </thead>
          <tbody>
            {(!licenses || licenses.length === 0) ? (
              <tr><td colSpan={4} className="p-8 text-center text-muted-foreground text-xs">لایسنسی تعریف نشده.</td></tr>
            ) : licenses.map((l: any) => (
              <tr key={l._id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                <td className="p-3 font-mono text-xs">{l.key}</td>
                <td className="p-3 text-center text-xs">{l.type === "permanent" ? "دائمی" : l.type === "yearly" ? "سالانه" : "ماهانه"}</td>
                <td className="p-3 text-center text-xs text-muted-foreground">{l.expiryDate ? new Date(l.expiryDate).toLocaleDateString("fa-IR") : "—"}</td>
                <td className="p-3 text-center">
                  <span className={`text-[10px] px-2.5 py-1 rounded-full font-medium ${l.isActive ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
                    {l.isActive ? "فعال" : "غیرفعال"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
 *  صفحه اصلی تنظیمات
 * ═══════════════════════════════════════════════════════════════ */
export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("general");
  const [searchQuery, setSearchQuery] = useState("");

  // فیلتر بخش‌ها بر اساس جستجو
  const filteredGroups = useMemo(() => {
    if (!searchQuery.trim()) return SECTION_GROUPS;
    const q = searchQuery.toLowerCase();
    return SECTION_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => item.label.includes(q) || item.desc.includes(q)
      ),
    })).filter((group) => group.items.length > 0);
  }, [searchQuery]);

  const currentSection = SECTION_GROUPS.flatMap((g) => g.items).find((s) => s.id === activeSection);

  return (
    <div className="space-y-6">
      {/* هدر صفحه */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">تنظیمات فروشگاه</h1>
        <p className="text-sm text-muted-foreground mt-0.5">پیکربندی بخش‌های مختلف فروشگاه</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">
        {/* ── سایدبار تنظیمات ── */}
        <div className="rounded-2xl border bg-card overflow-hidden h-fit lg:sticky lg:top-6">
          {/* جستجو */}
          <div className="p-3 border-b">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی تنظیمات..."
                className="w-full pr-9 pl-3 py-2 rounded-xl bg-muted/50 text-xs outline-none focus:bg-muted focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/40"
              />
            </div>
          </div>

          {/* لیست بخش‌ها */}
          <div className="p-2 max-h-[calc(100vh-220px)] overflow-y-auto sidebar-scroll">
            {filteredGroups.map((group) => (
              <div key={group.label} className="mb-2">
                <p className="px-3 py-1.5 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const isActive = activeSection === item.id;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveSection(item.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-all duration-200 ${
                          isActive
                            ? "bg-primary/10 text-primary font-semibold"
                            : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                        }`}
                      >
                        <div className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          isActive ? "bg-primary/15" : "bg-muted/50"
                        }`}>
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <span className="truncate">{item.label}</span>
                        {isActive && <ChevronLeft className="h-3 w-3 mr-auto shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── محتوای اصلی ── */}
        <div className="rounded-2xl border bg-card p-6">
          <SettingsForm section={activeSection} />
        </div>
      </div>
    </div>
  );
}
