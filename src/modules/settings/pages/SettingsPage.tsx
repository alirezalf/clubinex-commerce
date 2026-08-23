import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useMemo, useEffect } from "react";
import { toast } from "sonner";
import {
  Settings, Globe, Share2, CreditCard, Mail, MessageSquare, Palette,
  Shield, Database, Loader2, Check, Crown, Key, Lock, Truck, FileText,
  Type, Bell, ChevronLeft, Search, Save, Eye, EyeOff, Zap, RotateCcw,
  Phone, CalendarClock, Hash, Layout
} from "lucide-react";
import { THEME_PRESETS, applyTheme, getCurrentTheme, applyFont } from "@/config/themes";
import { ThemePreviewCard } from "../components/ThemePreviewCard";

/* ═══════════════════════════════════════════════════════════════
 *  تنظیمات فروشگاه — بازطراحی حرفه‌ای
 * ═══════════════════════════════════════════════════════════════ */

// ── ۳ تم سایدبار ──
const SIDEBAR_THEMES = [
  { id: "sidebar-light", label: "روشن", desc: "سایدبار سفید با حاشیه", bg: "#ffffff", text: "#1a1a1a", hover: "#f3f4f6", active: "#ede9fe" },
  { id: "sidebar-dark", label: "تاریک", desc: "سایدبار مشکی مدرن", bg: "#111827", text: "#e5e7eb", hover: "#1f2937", active: "#312e81" },
  { id: "sidebar-gradient", label: "گرادیانت", desc: "سایدبار رنگی گرادیانت", bg: "linear-gradient(180deg, #4f46e5, #7c3aed)", text: "#ffffff", hover: "rgba(255,255,255,0.1)", active: "rgba(255,255,255,0.2)" },
];

// ── گروه‌بندی بخش‌ها ──
const SECTION_GROUPS = [
  { label: "عمومی", items: [
    { id: "general", label: "عمومی", icon: Settings, desc: "نام سایت، اطلاعات تماس" },
    { id: "seo", label: "سئو", icon: Globe, desc: "متاتگ‌ها و بهینه‌سازی" },
    { id: "social", label: "شبکه‌های اجتماعی", icon: Share2, desc: "لینک‌های اجتماعی" },
  ]},
  { label: "ظاهر", items: [
    { id: "themes", label: "تم و رنگ‌بندی", icon: Palette, desc: "قالب و رنگ سایت" },
    { id: "font", label: "فونت", icon: Type, desc: "فونت و اندازه متن" },
  ]},
  { label: "فروش", items: [
    { id: "payment", label: "درگاه پرداخت", icon: CreditCard, desc: "تنظیمات پرداخت آنلاین" },
    { id: "shipping", label: "ارسال و حمل", icon: Truck, desc: "روش‌های ارسال" },
    { id: "tax", label: "مالیات", icon: Hash, desc: "نرخ مالیات و عوارض" },
  ]},
  { label: "ارتباطات", items: [
    { id: "email", label: "ایمیل (SMTP)", icon: Mail, desc: "سرور ایمیل" },
    { id: "sms", label: "پیامک", icon: Phone, desc: "پنل اس‌ام‌اس" },
    { id: "notifications", label: "اعلانات", icon: Bell, desc: "نوتیفیکیشن‌ها" },
  ]},
  { label: "امنیت", items: [
    { id: "captcha", label: "کپچا", icon: Shield, desc: "محافظت از فرم‌ها" },
    { id: "lockscreen", label: "قفل صفحه", icon: Lock, desc: "قفل خودکار" },
    { id: "license", label: "لایسنس", icon: Key, desc: "مدیریت مجوز" },
  ]},
  { label: "ابزار", items: [
    { id: "seed", label: "داده‌های تستی", icon: Database, desc: "ایجاد نمونه" },
  ]},
];

// ── کامپوننت‌های UI ──
function Field({ label, placeholder, value, onChange, type = "text", icon: Icon, compact }: {
  label: string; placeholder: string; value: string; onChange: (v: string) => void; type?: string; icon?: React.ComponentType<{ className?: string }>; compact?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const isPw = type === "password";
  return (
    <div className="group">
      <label className="block text-[11px] font-medium text-muted-foreground mb-1 group-focus-within:text-primary transition-colors">{label}</label>
      <div className={`relative flex items-center rounded-lg border bg-card transition-all duration-200 ${focused ? "border-primary/40 ring-2 ring-primary/10 shadow-sm" : "border-border hover:border-border/80"}`}>
        {Icon && <div className="pr-2.5 pl-0.5"><Icon className="h-3.5 w-3.5 text-muted-foreground/60" /></div>}
        <input type={isPw && !showPw ? "password" : type} value={value} onChange={(e) => onChange(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} placeholder={placeholder} className={`flex-1 bg-transparent ${compact ? "px-2.5 py-2" : "px-3 py-2.5"} text-sm outline-none placeholder:text-muted-foreground/40`} />
        {isPw && <button type="button" onClick={() => setShowPw(!showPw)} className="pr-2.5 text-muted-foreground/50 hover:text-muted-foreground transition-colors">{showPw ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}</button>}
      </div>
    </div>
  );
}

function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: () => void; label: string; description?: string; }) {
  return (
    <button type="button" onClick={onChange} className="w-full flex items-center justify-between gap-4 p-3.5 rounded-xl bg-card border border-border hover:border-border/80 transition-all">
      <div className="text-right"><p className="text-sm font-medium">{label}</p>{description && <p className="text-[11px] text-muted-foreground mt-0.5">{description}</p>}</div>
      <div className={`relative h-6 w-11 rounded-full transition-colors duration-200 shrink-0 ${checked ? "bg-primary" : "bg-muted"}`}>
        <div className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${checked ? "translate-x-[22px]" : "translate-x-0.5"}`} />
      </div>
    </button>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; }) {
  return (
    <div>
      <label className="block text-xs font-medium text-muted-foreground mb-1.5">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl border bg-card px-3 py-2.5 text-sm outline-none border-border focus:border-primary/40 focus:ring-2 focus:ring-primary/10 transition-all appearance-none cursor-pointer" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "12px center" }}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function ColorPicker({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-3">
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="w-8 h-8 rounded-lg border border-border cursor-pointer shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium">{label}</p>
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className="w-full text-[11px] text-muted-foreground bg-transparent outline-none font-mono" />
      </div>
    </div>
  );
}

function SaveButton({ onClick, loading }: { onClick: () => void; loading?: boolean }) {
  return (
    <div className="sticky bottom-0 bg-background/80 backdrop-blur-sm border-t pt-3 mt-4 -mx-6 px-6 pb-0">
      <button onClick={onClick} disabled={loading} className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        ذخیره تنظیمات
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
 *  فرم تنظیمات هر بخش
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
  const [sidebarTheme, setSidebarTheme] = useState(() => localStorage.getItem("clubinex-sidebar-theme") || "sidebar-light");

  const getVal = (key: string) => { const existing = settings?.find((s) => s.key === key); return values[key] ?? existing?.value ?? ""; };
  const setVal = (key: string, value: any) => setValues((prev) => ({ ...prev, [key]: value }));

  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      for (const [key, value] of Object.entries(values)) {
        await setSetting({ key, value, category: section, isPublic: true });
      }
      toast.success("تنظیمات ذخیره شد.");
    } catch { toast.error("خطا در ذخیره‌سازی."); } finally { setIsSaving(false); }
  };

  const handleThemeChange = (themeId: string) => {
    applyTheme(themeId);
    setActiveTheme(themeId);
    toast.success("تم تغییر کرد.");
  };

  const handleSidebarTheme = (id: string) => {
    setSidebarTheme(id);
    localStorage.setItem("clubinex-sidebar-theme", id);
    toast.success("سبک سایدبار تغییر کرد.");
  };

  const handleResetDefaults = () => {
    if (!confirm("آیا از بازگشت به تنظیمات پیش‌فرض اطمینان دارید؟")) return;
    applyTheme("royal-indigo");
    applyFont("Vazirmatn", "14");
    setActiveTheme("royal-indigo");
    localStorage.removeItem("clubinex-font");
    localStorage.removeItem("clubinex-fontSize");
    localStorage.removeItem("clubinex-sidebar-theme");
    setSidebarTheme("sidebar-light");
    toast.success("تنظیمات به حالت پیش‌فرض بازگشت.");
  };

  const renderFields = () => {
    switch (section) {
      case "general": return (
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
      case "seo": return (
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 p-5 border border-emerald-200/50">
            <h3 className="font-semibold text-sm mb-1">بهینه‌سازی موتورهای جستجو</h3>
            <p className="text-xs text-muted-foreground">متاتگ‌ها و تنظیمات SEO.</p>
          </div>
          <Field label="عنوان صفحه (Title)" placeholder="فروشگاه آنلاین Clubinex" value={getVal("seoTitle")} onChange={(v) => setVal("seoTitle", v)} icon={Globe} />
          <Field label="توضیحات متا (Description)" placeholder="توضیح کوتاه برای موتورهای جستجو..." value={getVal("seoDescription")} onChange={(v) => setVal("seoDescription", v)} />
          <Field label="کلمات کلیدی" placeholder="فروشگاه, آنلاین, خرید" value={getVal("seoKeywords")} onChange={(v) => setVal("seoKeywords", v)} />
          <SaveButton onClick={handleSaveAll} loading={isSaving} />
        </div>
      );
      case "social": return (
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 p-5 border border-blue-200/50">
            <h3 className="font-semibold text-sm mb-1">شبکه‌های اجتماعی</h3>
            <p className="text-xs text-muted-foreground">لینک‌های صفحات اجتماعی فروشگاه.</p>
          </div>
          <Field label="اینستاگرام" placeholder="https://instagram.com/clubinex" value={getVal("instagram")} onChange={(v) => setVal("instagram", v)} icon={Share2} />
          <Field label="تلگرام" placeholder="https://t.me/clubinex" value={getVal("telegram")} onChange={(v) => setVal("telegram", v)} />
          <Field label="واتساپ" placeholder="۰۹۱۲۱۲۳۴۵۶۷" value={getVal("whatsapp")} onChange={(v) => setVal("whatsapp", v)} icon={Phone} />
          <SaveButton onClick={handleSaveAll} loading={isSaving} />
        </div>
      );

      // ── تم و رنگ‌بندی ──
      case "themes": {
        // هماهنگ با تم: رنگ‌های سفارشی = رنگ‌های تم اصلی
        const [syncWithTheme, setSyncWithTheme] = useState(() => getVal("syncColorsWithTheme") !== false);
        return (
        <div className="space-y-8">
          {/* هدر */}
          <div className="rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50 p-5 border border-violet-200/50">
            <h3 className="font-semibold text-sm mb-1">تم و رنگ‌بندی فروشگاه</h3>
            <p className="text-xs text-muted-foreground">ظاهر سایت را با پیش‌نمایش زنده انتخاب کنید.</p>
          </div>

          {/* گرید تم‌ها با پیش‌نمایش */}
          <div>
            <h4 className="text-sm font-semibold mb-3">انتخاب تم اصلی</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {THEME_PRESETS.map((theme) => {
                const isDark = document.documentElement.classList.contains("dark");
                const vars = isDark && theme.darkVars ? { ...theme.vars, ...theme.darkVars } : theme.vars;
                return (
                  <ThemePreviewCard
                    key={theme.id}
                    name={theme.name}
                    nameFa={theme.nameFa}
                    isActive={activeTheme === theme.id}
                    primary={vars["--primary"] || theme.preview}
                    accent={vars["--accent"] || theme.accentPreview}
                    sidebar={vars["--sidebar"] || "#f8f9fa"}
                    background={vars["--background"] || "#ffffff"}
                    card={vars["--card"] || "#ffffff"}
                    border={vars["--border"] || "#e5e7eb"}
                    onClick={() => handleThemeChange(theme.id)}
                  />
                );
              })}
            </div>
          </div>

          {/* ۳ تم سایدبار — با پیش‌نمایش لایوت متفاوت */}
          <div>
            <h4 className="text-sm font-semibold mb-3">سبک سایدبار</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* روشن — سایدبار سفید با آیکون‌های رنگی و خط جدا */}
              <button onClick={() => handleSidebarTheme("sidebar-light")} className={`rounded-2xl border-2 overflow-hidden transition-all ${sidebarTheme === "sidebar-light" ? "border-primary shadow-lg shadow-primary/10" : "border-border/50 hover:border-border hover:shadow-md"}`}>
                <div className="h-28 bg-white p-2 flex">
                  <div className="w-20 h-full border-l-2 border-border bg-gray-50 rounded-l-xl flex flex-col gap-1 p-2">
                    <div className="w-6 h-6 rounded-lg bg-primary/10 mx-auto" />
                    {[1,2,3,4].map(i => <div key={i} className="h-2 rounded-full mx-1" style={{ background: i===2 ? "var(--primary)" : "var(--muted)" }} />)}
                  </div>
                  <div className="flex-1 flex flex-col gap-1 p-1">
                    <div className="h-3 rounded bg-gray-100 w-full" />
                    <div className="flex gap-1 flex-1">
                      <div className="flex-1 rounded-lg bg-white border border-gray-200" />
                      <div className="flex-1 rounded-lg bg-white border border-gray-200" />
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-white border-t border-gray-100 text-center">
                  <p className="text-xs font-bold text-gray-800">روشن</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">سایدبار سفید مینیمال با حاشیه</p>
                  {sidebarTheme === "sidebar-light" && <Check className="h-4 w-4 text-primary mx-auto mt-1.5" />}
                </div>
              </button>
              {/* تاریک — سایدبار مشکی با گرادیانت ملایم */}
              <button onClick={() => handleSidebarTheme("sidebar-dark")} className={`rounded-2xl border-2 overflow-hidden transition-all ${sidebarTheme === "sidebar-dark" ? "border-primary shadow-lg shadow-primary/10" : "border-border/50 hover:border-border hover:shadow-md"}`}>
                <div className="h-28 bg-gray-100 p-2 flex">
                  <div className="w-20 h-full rounded-l-xl flex flex-col gap-1.5 p-2" style={{ background: "linear-gradient(180deg, #111827, #1e293b)" }}>
                    <div className="w-6 h-6 rounded-lg bg-indigo-500/30 mx-auto" />
                    {[1,2,3,4].map(i => <div key={i} className="h-1.5 rounded-full mx-2" style={{ background: i===2 ? "#818cf8" : "rgba(255,255,255,0.08)" }} />)}
                  </div>
                  <div className="flex-1 flex flex-col gap-1 p-1">
                    <div className="h-3 rounded bg-gray-200 w-full" />
                    <div className="flex gap-1 flex-1">
                      <div className="flex-1 rounded-lg bg-white border border-gray-200" />
                      <div className="flex-1 rounded-lg bg-white border border-gray-200" />
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-white border-t border-gray-100 text-center">
                  <p className="text-xs font-bold text-gray-800">تاریک</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">سایدبار مشکی مدرن با افکت شیشه‌ای</p>
                  {sidebarTheme === "sidebar-dark" && <Check className="h-4 w-4 text-primary mx-auto mt-1.5" />}
                </div>
              </button>
              {/* گرادیانت — سایدبار رنگی با لایوت متفاوت */}
              <button onClick={() => handleSidebarTheme("sidebar-gradient")} className={`rounded-2xl border-2 overflow-hidden transition-all ${sidebarTheme === "sidebar-gradient" ? "border-primary shadow-lg shadow-primary/10" : "border-border/50 hover:border-border hover:shadow-md"}`}>
                <div className="h-28 bg-gray-100 p-2 flex">
                  <div className="w-20 h-full rounded-l-xl flex flex-col items-center gap-1 p-2" style={{ background: "linear-gradient(160deg, #6366f1, #8b5cf6, #a855f7)" }}>
                    <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center"><div className="w-4 h-4 rounded-md bg-white/80" /></div>
                    <div className="w-full h-0.5 bg-white/10 my-0.5" />
                    {[1,2,3].map(i => <div key={i} className="flex items-center gap-1 w-full"><div className="w-4 h-4 rounded-lg" style={{ background: i===1 ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.08)" }} /><div className="h-1.5 rounded-full flex-1" style={{ background: i===1 ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.1)" }} /></div>)}
                  </div>
                  <div className="flex-1 flex flex-col gap-1 p-1">
                    <div className="h-3 rounded bg-gray-200 w-full" />
                    <div className="flex gap-1 flex-1">
                      <div className="flex-1 rounded-lg bg-white border border-gray-200" />
                      <div className="flex-1 rounded-lg bg-white border border-gray-200" />
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-white border-t border-gray-100 text-center">
                  <p className="text-xs font-bold text-gray-800">گرادیانت</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">سایدبار رنگی با آیکون‌های شیشه‌ای</p>
                  {sidebarTheme === "sidebar-gradient" && <Check className="h-4 w-4 text-primary mx-auto mt-1.5" />}
                </div>
              </button>
            </div>
          </div>

          {/* رنگ‌بندی سفارشی + رنگ تاپبار + ساب‌نوار */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold">رنگ‌های سفارشی</h4>
              <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                <input type="checkbox" checked={syncWithTheme} onChange={() => { setSyncWithTheme(!syncWithTheme); setVal("syncColorsWithTheme", !syncWithTheme); }} className="rounded" />
                هماهنگ با تم
              </label>
            </div>
            <div className="rounded-xl border bg-card p-4 space-y-4">
              {/* رنگ‌های اصلی */}
              <div>
                <p className="text-[11px] font-medium text-muted-foreground mb-2">رنگ‌های اصلی</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  <ColorPicker label="رنگ اصلی" value={getVal("customPrimary") || "#6366f1"} onChange={(v) => setVal("customPrimary", v)} />
                  <ColorPicker label="رنگ ثانویه" value={getVal("customAccent") || "#8b5cf6"} onChange={(v) => setVal("customAccent", v)} />
                  <ColorPicker label="پس‌زمینه" value={getVal("customBg") || "#f8fafc"} onChange={(v) => setVal("customBg", v)} />
                  <ColorPicker label="رنگ کارت‌ها" value={getVal("customCard") || "#ffffff"} onChange={(v) => setVal("customCard", v)} />
                  <ColorPicker label="رنگ متن" value={getVal("customForeground") || "#0f172a"} onChange={(v) => setVal("customForeground", v)} />
                  <ColorPicker label="رنگ حاشیه" value={getVal("customBorder") || "#e2e8f0"} onChange={(v) => setVal("customBorder", v)} />
                </div>
              </div>
              {/* رنگ نوارها */}
              <div className="border-t border-border/50 pt-4">
                <p className="text-[11px] font-medium text-muted-foreground mb-2">رنگ نوارها و المان‌ها</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  <ColorPicker label="رنگ تاپبار" value={getVal("customTopbar") || "#ffffff"} onChange={(v) => { setVal("customTopbar", v); document.documentElement.style.setProperty("--topbar-bg", v); }} />
                  <ColorPicker label="رنگ ساب‌نوار" value={getVal("customSubnav") || "#f8fafc"} onChange={(v) => { setVal("customSubnav", v); document.documentElement.style.setProperty("--subnav-bg", v); }} />
                  <ColorPicker label="رنگ سایدبار" value={getVal("customSidebar") || "#f8fafc"} onChange={(v) => { setVal("customSidebar", v); document.documentElement.style.setProperty("--sidebar-bg", v); }} />
                  <ColorPicker label="رنگ برادکرامپ" value={getVal("customBreadcrumb") || "#f8fafc"} onChange={(v) => { setVal("customBreadcrumb", v); document.documentElement.style.setProperty("--breadcrumb-bg", v); }} />
                  <ColorPicker label="رنگ فوتر" value={getVal("customFooter") || "#111827"} onChange={(v) => setVal("customFooter", v)} />
                </div>
              </div>
              {/* شفافیت و افکت‌ها */}
              <div className="border-t border-border/50 pt-4">
                <p className="text-[11px] font-medium text-muted-foreground mb-2">شفافیت و افکت‌ها</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-medium">شفافیت مودال</span>
                      <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{getVal("modalOpacity") || "95"}%</span>
                    </div>
                    <input type="range" min="50" max="100" value={getVal("modalOpacity") || "95"} onChange={(e) => { setVal("modalOpacity", e.target.value); document.documentElement.style.setProperty("--modal-opacity", e.target.value + "%"); }} className="w-full h-2 rounded-full appearance-none bg-muted cursor-pointer accent-primary" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-medium">شفافیت کارت‌ها</span>
                      <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{getVal("cardOpacity") || "100"}%</span>
                    </div>
                    <input type="range" min="50" max="100" value={getVal("cardOpacity") || "100"} onChange={(e) => { setVal("cardOpacity", e.target.value); document.documentElement.style.setProperty("--card-opacity", e.target.value + "%"); }} className="w-full h-2 rounded-full appearance-none bg-muted cursor-pointer accent-primary" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">افکت شیشه‌ای (Glass)</span>
                    <button type="button" onClick={() => { const next = getVal("glassEffect") !== true; setVal("glassEffect", next); document.documentElement.style.setProperty("--glass-blur", next ? "12px" : "0px"); }} className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${getVal("glassEffect") === true ? "bg-primary" : "bg-muted"}`}>
                      <div className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${getVal("glassEffect") === true ? "translate-x-[22px]" : "translate-x-0.5"}`} />
                    </button>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">برای بازگشت به رنگ‌های تم اصلی، دکمه بازگشت به پیش‌فرض را بزنید.</p>
            </div>
          </div>

          {/* دکمه بازگشت */}
          <button onClick={handleResetDefaults} className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-all">
            <RotateCcw className="h-4 w-4" /> بازگشت به تنظیمات پیش‌فرض
          </button>
          <SaveButton onClick={handleSaveAll} loading={isSaving} />
        </div>
        );
      }

      // ── فونت ──
      case "font": return (
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-fuchsia-50 to-pink-50 p-5 border border-fuchsia-200/50">
            <h3 className="font-semibold text-sm mb-1">تنظیمات فونت</h3>
            <p className="text-xs text-muted-foreground">فونت و اندازه متن سایت.</p>
          </div>
          <Select label="فونت اصلی سایت" value={getVal("fontFamily") || "Vazirmatn"} onChange={(v) => { setVal("fontFamily", v); applyFont(v, getVal("fontSize") || "14"); }} options={[
            { value: "Vazirmatn", label: "وزیرمتن (Vazirmatn)" }, { value: "IRANSans", label: "ایران‌سنس (IRANSans)" },
            { value: "YekanBakh", label: "یکان‌بخ (Yekan Bakh)" }, { value: "Shabnam", label: "شبنم (Shabnam)" },
            { value: "Tahoma", label: "تاهوما (Tahoma)" }, { value: "system-ui", label: "سیستم (System UI)" },
          ]} />
          <Field label="اندازه فونت (پیکسل)" placeholder="14" value={getVal("fontSize") || "14"} onChange={(v) => { setVal("fontSize", v); applyFont(getVal("fontFamily") || "Vazirmatn", v); }} icon={Type} />
          {/* پیش‌نمایش فونت */}
          <div className="rounded-xl border bg-card p-4">
            <p className="text-[11px] text-muted-foreground mb-2">پیش‌نمایش:</p>
            <p className="text-lg font-bold">فارسی — وزیرمتن</p>
            <p className="text-sm text-muted-foreground mt-1">این متن نمونه‌ای از فونت انتخابی شماست.</p>
          </div>
          <button onClick={handleResetDefaults} className="flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium text-muted-foreground hover:bg-muted/50 transition-all">
            <RotateCcw className="h-4 w-4" /> بازگشت به فونت پیش‌فرض
          </button>
          <SaveButton onClick={handleSaveAll} loading={isSaving} />
        </div>
      );

      case "payment": return (
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 p-5 border border-amber-200/50">
            <h3 className="font-semibold text-sm mb-1">درگاه‌های پرداخت بانکی</h3>
            <p className="text-xs text-muted-foreground">کلید API درگاه‌های فعال را وارد کنید.</p>
          </div>
          {[
            { name: "زرین‌پال", color: "blue", fields: [{ label: "Merchant ID", key: "zarinpal_merchant", ph: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" }] },
            { name: "پی‌پینگ", color: "green", fields: [{ label: "توکن", key: "payping_token", ph: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" }] },
            { name: "سامان کیان", color: "purple", fields: [{ label: "مرچنت کد", key: "saman_merchant", ph: "Terminal ID" }] },
            { name: "پاسارگاد", color: "teal", fields: [{ label: "کد پذیرنده", key: "pasargad_merchant", ph: "Merchant Code" }, { label: "کد ترمینال", key: "pasargad_terminal", ph: "Terminal Code" }] },
            { name: "ملت", color: "red", fields: [{ label: "شماره ترمینال", key: "mellat_terminal", ph: "Terminal ID" }, { label: "نام کاربری", key: "mellat_username", ph: "Username" }, { label: "رمز عبور", key: "mellat_password", ph: "••••••••", type: "password" }] },
          ].map((gw) => (
            <div key={gw.name} className="rounded-xl border bg-card p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className={`h-8 w-8 rounded-lg bg-${gw.color}-500/10 flex items-center justify-center`}><CreditCard className={`h-4 w-4 text-${gw.color}-500`} /></div>
                <p className="text-sm font-semibold">{gw.name}</p>
              </div>
              {gw.fields.length > 1 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {gw.fields.map((f) => <Field key={f.key} label={f.label} placeholder={f.ph} value={getVal(f.key)} onChange={(v) => setVal(f.key, v)} type={f.type} />)}
                </div>
              ) : <Field label={gw.fields[0].label} placeholder={gw.fields[0].ph} value={getVal(gw.fields[0].key)} onChange={(v) => setVal(gw.fields[0].key, v)} type={gw.fields[0].type} />}
            </div>
          ))}
          <div className="rounded-xl border bg-card p-4 space-y-3">
            <p className="text-sm font-semibold">صفحه بازگشت</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="آدرس بازگشت موفق" placeholder="/payment/return?status=success" value={getVal("payment_return_success")} onChange={(v) => setVal("payment_return_success", v)} />
              <Field label="آدرس بازگشت ناموفق" placeholder="/payment/return?status=failed" value={getVal("payment_return_failed")} onChange={(v) => setVal("payment_return_failed", v)} />
            </div>
          </div>
          <SaveButton onClick={handleSaveAll} loading={isSaving} />
        </div>
      );

      case "email": return (
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-rose-50 to-pink-50 p-5 border border-rose-200/50">
            <h3 className="font-semibold text-sm mb-1">تنظیمات ایمیل (SMTP)</h3>
            <p className="text-xs text-muted-foreground">اتصال به سرور ایمیل.</p>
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

      case "sms": return (
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-cyan-50 to-sky-50 p-5 border border-cyan-200/50">
            <h3 className="font-semibold text-sm mb-1">تنظیمات پنل پیامکی</h3>
            <p className="text-xs text-muted-foreground">اتصال به پنل‌های پیامکی.</p>
          </div>
          <Field label="API Key" placeholder="کلید API پنل پیامک" value={getVal("sms_api_key")} onChange={(v) => setVal("sms_api_key", v)} icon={Key} />
          <Field label="شماره ارسال کننده" placeholder="۱۰۰۰۰۰۰۰۰" value={getVal("sms_sender")} onChange={(v) => setVal("sms_sender", v)} icon={Phone} />
          <Field label="آدرس API" placeholder="https://api.kavenegar.com/v1/..." value={getVal("sms_endpoint")} onChange={(v) => setVal("sms_endpoint", v)} />
          <SaveButton onClick={handleSaveAll} loading={isSaving} />
        </div>
      );

      case "notifications": return (
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-indigo-50 to-blue-50 p-5 border border-indigo-200/50">
            <h3 className="font-semibold text-sm mb-1">تنظیمات اعلانات</h3>
            <p className="text-xs text-muted-foreground">نحوه ارسال اعلانات.</p>
          </div>
          <Toggle checked={getVal("notifEmail") !== false} onChange={() => setVal("notifEmail", getVal("notifEmail") === false ? true : false)} label="اعلان ایمیلی" description="ارسال ایمیل هنگام ثبت سفارش" />
          <Toggle checked={getVal("notifSms") !== false} onChange={() => setVal("notifSms", getVal("notifSms") === false ? true : false)} label="اعلان پیامکی" description="ارسال SMS هنگام ثبت سفارش" />
          <Toggle checked={getVal("notifSales") !== false} onChange={() => setVal("notifSales", getVal("notifSales") === false ? true : false)} label="اعلان به تیم فروش" description="اطلاع‌رسانی به ادمین‌ها" />
          <Toggle checked={getVal("notifLowStock") !== false} onChange={() => setVal("notifLowStock", getVal("notifLowStock") === false ? true : false)} label="هشدار موجودی کم" />
          <Toggle checked={getVal("notifPriceOld") !== false} onChange={() => setVal("notifPriceOld", getVal("notifPriceOld") === false ? true : false)} label="هشدار قیمت بروز نشده" />
          <SaveButton onClick={handleSaveAll} loading={isSaving} />
        </div>
      );

      case "captcha": return (
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-green-50 p-5 border border-emerald-200/50">
            <h3 className="font-semibold text-sm mb-1">کپچا و محافظت</h3>
          </div>
          <Toggle checked={getVal("captchaEnabled") === true} onChange={() => setVal("captchaEnabled", getVal("captchaEnabled") === true ? false : true)} label="فعال‌سازی کپچا" description="محافظت از فرم ورود در برابر ربات‌ها" />
          <SaveButton onClick={handleSaveAll} loading={isSaving} />
        </div>
      );

      case "lockscreen": return (
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-gray-100 p-5 border border-slate-200/50">
            <h3 className="font-semibold text-sm mb-1">قفل خودکار صفحه</h3>
          </div>
          <Toggle checked={getVal("lockscreenEnabled") !== false} onChange={() => setVal("lockscreenEnabled", getVal("lockscreenEnabled") === false ? true : false)} label="فعال‌سازی قفل خودکار" />
          <Field label="زمان قفل (دقیقه)" placeholder="10" value={getVal("lockscreenTimeout") || "10"} onChange={(v) => setVal("lockscreenTimeout", v)} icon={CalendarClock} />
          <SaveButton onClick={handleSaveAll} loading={isSaving} />
        </div>
      );

      case "tax": return (
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 p-5 border border-orange-200/50">
            <h3 className="font-semibold text-sm mb-1">مالیات و عوارض</h3>
          </div>
          <Field label="درصد مالیات (%)" placeholder="9" value={getVal("taxRate")} onChange={(v) => setVal("taxRate", v)} icon={Hash} />
          <Field label="مالیات ارسال (%)" placeholder="0" value={getVal("shippingTaxRate")} onChange={(v) => setVal("shippingTaxRate", v)} icon={Truck} />
          <div className="rounded-xl bg-muted/30 border p-4"><p className="text-xs text-muted-foreground">مالیات خودکار روی جمع کل اعمال می‌شود. نرخ پیش‌فرض ۹٪.</p></div>
          <SaveButton onClick={handleSaveAll} loading={isSaving} />
        </div>
      );

      case "shipping": return (
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-50 p-5 border border-teal-200/50">
            <h3 className="font-semibold text-sm mb-1">تنظیمات ارسال</h3>
          </div>
          <Field label="هزینه پایه (تومان)" placeholder="0" value={getVal("baseShippingCost")} onChange={(v) => setVal("baseShippingCost", v)} icon={Truck} />
          <Field label="هزینه هر کیلو (تومان)" placeholder="0" value={getVal("perKgShippingCost")} onChange={(v) => setVal("perKgShippingCost", v)} />
          <Field label="ارسال رایگان از (تومان)" placeholder="500000" value={getVal("freeShippingThreshold")} onChange={(v) => setVal("freeShippingThreshold", v)} icon={Zap} />
          <SaveButton onClick={handleSaveAll} loading={isSaving} />
        </div>
      );

      case "license": return <LicenseSettings />;

      case "seed": return (
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 p-5 border border-primary/10">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center"><Database className="h-5 w-5 text-primary" /></div>
              <div><h3 className="font-semibold text-sm">داده‌های تستی</h3><p className="text-xs text-muted-foreground">ایجاد یا حذف داده‌های نمونه</p></div>
            </div>
          </div>
          <div className="rounded-xl border bg-card p-5 space-y-3">
            <p className="text-sm font-medium">ایجاد داده‌های نمونه</p>
            <ul className="text-xs text-muted-foreground space-y-1"><li>• ۱۰ محصول، ۶ دسته‌بندی، ۵ برند</li><li>• ۳ کد تخفیف، ۳ روش ارسال</li><li>• نوتیفیکشن، تیکت، رزرو، نقش‌ها</li></ul>
            <button onClick={async () => { setIsSeeding(true); try { const r = await seedAll(); toast.success(`ایجاد شد (${r.productsCreated} محصول)`); } catch (e: any) { toast.error(e.message); } finally { setIsSeeding(false); } }} disabled={isSeeding} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50">
              {isSeeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />} {isSeeding ? "..." : "ایجاد داده‌ها"}
            </button>
          </div>
          <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-5 space-y-3">
            <p className="text-sm font-medium text-destructive">پاک کردن دیتابیس</p>
            <p className="text-xs text-muted-foreground">تمام داده‌های تستی پاک می‌شوند.</p>
            <button onClick={async () => { if (!confirm("⚠️ تمام داده‌ها پاک می‌شوند!")) return; setIsClearing(true); try { await clearAll(); toast.success("پاک شد."); } catch (e: any) { toast.error(e.message); } finally { setIsClearing(false); } }} disabled={isClearing} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-destructive text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50">
              {isClearing ? <Loader2 className="h-4 w-4 animate-spin" /> : "🗑️ پاک کردن"}
            </button>
          </div>
          <div className="rounded-xl border bg-amber-50/50 p-5 space-y-3">
            <div className="flex items-center gap-2"><Crown className="h-4 w-4 text-amber-500" /><p className="text-sm font-medium">تبدیل به ادمین</p></div>
            <p className="text-xs text-muted-foreground">دسترسی کامل به تمام بخش‌ها.</p>
            <button onClick={async () => { setIsMakingAdmin(true); try { await makeAdmin(); toast.success("ادمین شدید!"); } catch (e: any) { toast.error(e.message); } finally { setIsMakingAdmin(false); } }} disabled={isMakingAdmin} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50">
              {isMakingAdmin ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Crown className="h-4 w-4" /> تبدیل به ادمین</>}
            </button>
          </div>
        </div>
      );
    }
  };

  const currentSection = SECTION_GROUPS.flatMap((g) => g.items).find((s) => s.id === section);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        {currentSection && <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center"><currentSection.icon className="h-4.5 w-4.5 text-primary" /></div>}
        <div><h2 className="text-lg font-bold">{currentSection?.label || section}</h2><p className="text-xs text-muted-foreground">{currentSection?.desc}</p></div>
      </div>
      {renderFields()}
    </div>
  );
}

// ── لایسنس ──
function LicenseSettings() {
  const licenses = useQuery(api.settings.listLicenses);
  const createLicense = useMutation(api.settings.createLicense);
  const [key, setKey] = useState("");
  const [type, setType] = useState<"monthly" | "yearly" | "permanent">("permanent");
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50 p-5 border border-violet-200/50">
        <h3 className="font-semibold text-sm mb-1">مدیریت لایسنس</h3>
      </div>
      <div className="rounded-xl border bg-card p-4 space-y-3">
        <p className="text-sm font-medium">ایجاد لایسنس جدید</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input value={key} onChange={(e) => setKey(e.target.value)} placeholder="کلید لایسنس" className="rounded-xl border bg-background px-3 py-2.5 text-sm outline-none font-mono border-border focus:border-primary/40 focus:ring-2 focus:ring-primary/10 transition-all" />
          <select value={type} onChange={(e) => setType(e.target.value as any)} className="rounded-xl border bg-background px-3 py-2.5 text-sm outline-none border-border">
            <option value="permanent">دائمی</option><option value="yearly">سالانه</option><option value="monthly">ماهانه</option>
          </select>
          <button onClick={async () => { if (!key.trim()) return toast.error("کلید را وارد کنید."); try { await createLicense({ key: key.trim(), type, expiryDate: type === "permanent" ? undefined : Date.now() + (type === "monthly" ? 30 : 365) * 86400000, isActive: true, features: { products: true, orders: true, tickets: true, chat: true, reports: true, emailTemplates: true, bookings: true, brands: true, settings: true, discounts: true, shipping: true, roles: true } }); toast.success("لایسنس ایجاد شد."); setKey(""); } catch { toast.error("خطا."); } }} className="flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground px-4 py-2.5 text-sm font-semibold hover:opacity-90"><Key className="h-4 w-4" /> ایجاد</button>
        </div>
      </div>
      <div className="rounded-xl border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/30"><th className="p-3 text-right text-xs font-medium text-muted-foreground">کلید</th><th className="p-3 text-center text-xs font-medium text-muted-foreground">نوع</th><th className="p-3 text-center text-xs font-medium text-muted-foreground">انقضا</th><th className="p-3 text-center text-xs font-medium text-muted-foreground">وضعیت</th></tr></thead>
          <tbody>{(!licenses || licenses.length === 0) ? <tr><td colSpan={4} className="p-8 text-center text-muted-foreground text-xs">لایسنسی نیست.</td></tr> : licenses.map((l: any) => <tr key={l._id} className="border-b last:border-0 hover:bg-muted/20"><td className="p-3 font-mono text-xs">{l.key}</td><td className="p-3 text-center text-xs">{l.type === "permanent" ? "دائمی" : l.type === "yearly" ? "سالانه" : "ماهانه"}</td><td className="p-3 text-center text-xs text-muted-foreground">{l.expiryDate ? new Date(l.expiryDate).toLocaleDateString("fa-IR") : "—"}</td><td className="p-3 text-center"><span className={`text-[10px] px-2.5 py-1 rounded-full font-medium ${l.isActive ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>{l.isActive ? "فعال" : "غیرفعال"}</span></td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

// ── صفحه اصلی ──
export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("general");
  const [searchQuery, setSearchQuery] = useState("");
  const filteredGroups = useMemo(() => {
    if (!searchQuery.trim()) return SECTION_GROUPS;
    const q = searchQuery.toLowerCase();
    return SECTION_GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => i.label.includes(q) || i.desc.includes(q)) })).filter((g) => g.items.length > 0);
  }, [searchQuery]);
  const currentSection = SECTION_GROUPS.flatMap((g) => g.items).find((s) => s.id === activeSection);

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold tracking-tight">تنظیمات فروشگاه</h1><p className="text-sm text-muted-foreground mt-0.5">پیکربندی بخش‌های مختلف</p></div>
      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
        {/* سایدبار */}
        <div className="rounded-2xl border bg-card overflow-hidden h-fit lg:sticky lg:top-6">
          <div className="p-3 border-b">
            <div className="relative"><Search className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50" /><input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="جستجو..." className="w-full pr-9 pl-3 py-2 rounded-xl bg-muted/50 text-xs outline-none focus:bg-muted focus:ring-1 focus:ring-primary/20 transition-all" /></div>
          </div>
          <div className="p-2 max-h-[calc(100vh-220px)] overflow-y-auto sidebar-scroll">
            {filteredGroups.map((group) => (
              <div key={group.label} className="mb-2">
                <p className="px-3 py-1.5 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider">{group.label}</p>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const isActive = activeSection === item.id;
                    return (
                      <button key={item.id} onClick={() => setActiveSection(item.id)} className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-all duration-200 ${isActive ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"}`}>
                        <div className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${isActive ? "bg-primary/15" : "bg-muted/50"}`}><item.icon className="h-3.5 w-3.5" /></div>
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
        {/* محتوا */}
        <div className="rounded-2xl border bg-card p-4 sm:p-6">
          <SettingsForm section={activeSection} />
        </div>
      </div>
    </div>
  );
}
