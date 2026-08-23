import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { Settings, Globe, Share2, CreditCard, Mail, MessageSquare, Palette, Shield, Database, Loader2, Check, Crown, Key, Lock, Truck, FileText, Type, Bell } from "lucide-react";
import { THEME_PRESETS, applyTheme, getCurrentTheme } from "@/config/themes";

const sections = [
 { id: "general", label: "عمومی", icon: Settings },
 { id: "seo", label: "سئو و متاتگ‌ها", icon: Globe },
 { id: "social", label: "شبکه‌های اجتماعی", icon: Share2 },
 { id: "themes", label: "تم و ظاهر", icon: Palette },
 { id: "payment", label: "درگاه پرداخت", icon: CreditCard },
 { id: "email", label: "ایمیل و SMTP", icon: Mail },
 { id: "sms", label: "پیامک", icon: MessageSquare },
 { id: "notifications", label: "اعلانات", icon: Bell },
 { id: "colors", label: "رنگ‌بندی پیشرفته", icon: Palette },
 { id: "captcha", label: "کپچا و امنیت", icon: Shield },
 { id: "lockscreen", label: "قفل صفحه", icon: Lock },
 { id: "tax", label: "مالیات و عوارض", icon: FileText },
 { id: "font", label: "فونت", icon: Type },
 { id: "license", label: "لایسنس", icon: Key },
 { id: "seed", label: "داده‌های تستی", icon: Database },
];

function SettingsForm({ section }: { section: string }) {
 const settings = useQuery(api.settings.getByCategory, { category: section });
 const setSetting = useMutation(api.settings.set);
 const seedAll = useMutation(api.seed.seedAll);
 const clearAll = useMutation(api.seed.clearAll);
 const makeAdmin = useMutation(api.users.makeAdmin);
 const [values, setValues] = useState<Record<string, any>>({});
 const [isSeeding, setIsSeeding] = useState(false);
 const [isClearing, setIsClearing] = useState(false);
 const [isMakingAdmin, setIsMakingAdmin] = useState(false);
 const [activeTheme, setActiveTheme] = useState(getCurrentTheme());

 const getVal = (key: string) => { const existing = settings?.find((s) => s.key === key); return values[key] ?? existing?.value ?? ""; };
 const handleSave = async (key: string, value: any) => { try { await setSetting({ key, value, category: section, isPublic: true }); toast.success("ذخیره شد."); } catch { toast.error("خطا در ذخیره‌سازی."); } };

 const handleSeed = async () => {
 setIsSeeding(true);
 try { const result = await seedAll(); toast.success(`داده‌های تستی با موفقیت ایجاد شدند! (${result.productsCreated} محصول)`); }
 catch (error: any) { toast.error(error.message || "خطا در ایجاد داده‌ها."); }
 finally { setIsSeeding(false); }
 };

 const handleClearAll = async () => {
 if (!confirm("⚠️ هشدار: تمام داده‌های تستی (محصولات، سفارشات، تخفیف‌ها، و...) پاک خواهند شد. کاربران حفظ می‌شوند. آیا اطمینان دارید؟")) return;
 setIsClearing(true);
 try { await clearAll(); toast.success("دیتابیس با موفقیت پاک شد."); }
 catch (error: any) { toast.error(error.message || "خطا در پاک کردن."); }
 finally { setIsClearing(false); }
 };

 const handleMakeAdmin = async () => {
 setIsMakingAdmin(true);
 try { await makeAdmin(); toast.success("شما اکنون ادمین هستید!"); }
 catch (error: any) { toast.error(error.message || "خطا."); }
 finally { setIsMakingAdmin(false); }
 };

 const handleThemeChange = (themeId: string) => {
 applyTheme(themeId);
 setActiveTheme(themeId);
 toast.success("تم با موفقیت تغییر کرد.");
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
 case "themes": return <div className="space-y-6">
 <div>
 <h3 className="text-lg font-semibold mb-1">انتخاب تم فروشگاه</h3>
 <p className="text-sm text-muted-foreground mb-4">یکی از تم‌های پیش‌فرض زیر را انتخاب کنید. رنگ‌بندی سراسر فروشگاه تغییر خواهد کرد.</p>
 </div>
 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
 {THEME_PRESETS.map((theme) => (
 <button
 key={theme.id}
 onClick={() => handleThemeChange(theme.id)}
 className={`clay-card p-4 text-center transition-all duration-200 cursor-pointer ${
 activeTheme === theme.id ? "ring-2 ring-primary ring-offset-2" : "hover:scale-105"
 }`}
 >
 <div className="relative mb-3 flex justify-center">
 <div
 className="h-16 w-16 rounded-2xl shadow-inner"
 style={{ background: theme.preview }}
 />
 {activeTheme === theme.id && (
 <div className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white">
 <Check className="h-3 w-3" />
 </div>
 )}
 </div>
 <p className="text-sm font-medium">{theme.nameFa}</p>
 <p className="text-[10px] text-muted-foreground mt-0.5">{theme.name}</p>
 </button>
 ))}
 </div>
 <div className="clay-surface p-4 mt-4">
 <p className="text-sm text-muted-foreground">
 💡 تم انتخابی در مرورگر شما ذخیره می‌شود. برای تغییر تم سراسری فروشگاه، تنظیمات را از بخش عمومی ذخیره کنید.
 </p>
 </div>
 </div>;
 case "captcha": return <div className="space-y-4">
 <div className="clay-surface p-4 flex items-center justify-between">
 <span className="text-sm font-medium">فعال‌سازی کپچا در صفحه ورود</span>
 <button onClick={() => handleSave("captchaEnabled", !getVal("captchaEnabled"))} className={`clay-icon flex h-8 w-12 items-center justify-center rounded-full transition-colors ${getVal("captchaEnabled") ? "bg-primary" : "bg-muted"}`}>
 <div className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${getVal("captchaEnabled") ? "translate-x-3" : "-translate-x-1"}`} />
 </button>
 </div>
 </div>;
 case "lockscreen": return <div className="space-y-4">
 <div className="clay-surface p-4 rounded-2xl space-y-3">
 <h3 className="text-sm font-semibold">تنظیمات قفل صفحه</h3>
 <p className="text-xs text-muted-foreground">پس از مدت زمان مشخص بدون فعالیت، صفحه به صورت خودکار قفل می‌شود.</p>
 </div>
 <div className="clay-surface p-4 flex items-center justify-between">
 <span className="text-sm font-medium">فعال‌سازی قفل خودکار</span>
 <button onClick={() => handleSave("lockscreenEnabled", !getVal("lockscreenEnabled"))} className={`clay-icon flex h-8 w-12 items-center justify-center rounded-full transition-colors ${getVal("lockscreenEnabled") !== false ? "bg-primary" : "bg-muted"}`}>
 <div className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${getVal("lockscreenEnabled") !== false ? "translate-x-3" : "-translate-x-1"}`} />
 </button>
 </div>
 <Field label="زمان قفل (دقیقه)" placeholder="10" keyName="lockscreenTimeout" />
 </div>;
 case "tax": return <div className="space-y-4">
 <div className="clay-surface p-4 rounded-2xl space-y-3">
 <h3 className="text-sm font-semibold">تنظیمات مالیات و عوارض</h3>
 <p className="text-xs text-muted-edge">درصد مالیات بر ارزش افزوده روی سفارشات.</p>
 </div>
 <Field label="درصد مالیات بر ارزش افزوده" placeholder="9" keyName="taxRate" />
 <Field label="مالیات ارسال (%)" placeholder="0" keyName="shippingTaxRate" />
 <div className="clay-surface p-4">
 <p className="text-xs text-muted-foreground">💡 مالیات به صورت خودکار روی جمع کل سفارش اعمال می‌شود. نرخ پیش‌فرض ۹٪ است.</p>
 </div>
 </div>;
 case "font": return <div className="space-y-4">
 <div className="clay-surface p-4 rounded-2xl space-y-3">
 <h3 className="text-sm font-semibold">تنظیمات فونت</h3>
 <p className="text-xs text-muted-foreground">فونت پیش‌فرض سایت را انتخاب کنید.</p>
 </div>
 <div className="clay-surface p-4">
 <label className="text-xs text-muted-foreground mb-2 block">فونت اصلی سایت</label>
 <select value={getVal("fontFamily") || "Vazirmatn"} onChange={(e) => { setValues({ ...values, fontFamily: e.target.value }); handleSave("fontFamily", e.target.value); }} className="clay-input w-full p-3 text-sm outline-none">
 <option value="Vazirmatn">وزیرمتن (Vazirmatn)</option>
 <option value="IRANSans">ایران‌سنس (IRANSans)</option>
 <option value="YekanBakh">یکان‌بخ (Yekan Bakh)</option>
 <option value="Shabnam">شبنم (Shabnam)</option>
 <option value="Tahoma">تاهوما (Tahoma)</option>
 <option value="system-ui">سیستم (System UI)</option>
 </select>
 </div>
 <Field label="اندازه فونت پایه (پیکسل)" placeholder="14" keyName="fontSize" />
 </div>;
 case "license": return <LicenseSettings />;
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
 <div className="flex gap-3">
 <button onClick={handleSeed} disabled={isSeeding} className="clay-button flex items-center gap-2 px-6 py-3 text-sm font-semibold">
 {isSeeding ? <><Loader2 className="h-4 w-4 animate-spin" /> در حال ایجاد...</> : <><Database className="h-4 w-4" /> ایجاد تمام داده‌های تستی</>}
 </button>
 <button onClick={handleClearAll} disabled={isClearing} className="clay-button flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-rose-500 hover:bg-rose-600 text-white">
 {isClearing ? <><Loader2 className="h-4 w-4 animate-spin" /> در حال پاک کردن...</> : <>🗑️ پاک کردن دیتابیس</>}
 </button>
 </div>
 </div>

 {/* Make Admin */}
 <div className="clay-card p-6 bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200">
 <div className="flex items-center gap-3 mb-4">
 <div className="clay-icon flex h-12 w-12 items-center justify-center bg-amber-100 text-amber-600"><Crown className="h-6 w-6" /></div>
 <div>
 <h3 className="font-semibold">تبدیل به ادمین</h3>
 <p className="text-sm text-muted-foreground">در مرحله توسعه، خود را ادمین کنید تا به همه بخش‌ها دسترسی داشته باشید</p>
 </div>
 </div>
 <button onClick={handleMakeAdmin} disabled={isMakingAdmin} className="clay-button flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-amber-500 hover:bg-amber-600">
 {isMakingAdmin ? <><Loader2 className="h-4 w-4 animate-spin" /> ...</> : <><Crown className="h-4 w-4" /> تبدیل به ادمین</>}
 </button>
 </div>
 </div>;
 case "payment": return <div className="space-y-4">
 <div className="clay-surface p-4 rounded-2xl space-y-3">
 <h3 className="text-sm font-semibold">درگاه‌های پرداخت</h3>
 <p className="text-xs text-muted-foreground">کلید API درگاه‌های پرداخت بانکی را وارد کنید.</p>
 </div>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
  <Field label="زرین‌پال — کلید اصلی" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" keyName="zarinpal_merchant" />
  <Field label="پی‌پینگ — توکن" placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" keyName="payping_token" />
 </div>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
  <Field label="سامان — مرچنت کد" placeholder="Terminal ID" keyName="saman_merchant" />
  <Field label="پاسارگاد — کد پذیرنده" placeholder="Merchant Code" keyName="pasargad_merchant" />
 </div>
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
  <Field label="پاسارگاد — ترمینال" placeholder="Terminal Code" keyName="pasargad_terminal" />
  <Field label="ملت — شماره ترمینال" placeholder="Terminal ID" keyName="mellat_terminal" />
  <Field label="ملت — نام کاربری" placeholder="Username" keyName="mellat_username" />
 </div>
 <Field label="ملت — رمز عبور" placeholder="Password" keyName="mellat_password" />
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
  <Field label="آدرس بازگشت موفق" placeholder="/payment/return?status=success" keyName="payment_return_success" />
  <Field label="آدرس بازگشت ناموفق" placeholder="/payment/return?status=failed" keyName="payment_return_failed" />
 </div>
 </div>;
 case "email": return <div className="space-y-4">
 <div className="clay-surface p-4 rounded-2xl space-y-3">
 <h3 className="text-sm font-semibold">تنظیمات ایمیل (SMTP)</h3>
 <p className="text-xs text-muted-foreground">اطلاعات سرور ایمیل برای ارسال اعلانات و ایمیل‌های سیستمی.</p>
 </div>
 <Field label="SMTP Host" placeholder="smtp.gmail.com" keyName="smtp_host" />
 <Field label="SMTP Port" placeholder="587" keyName="smtp_port" />
 <Field label="نام کاربری" placeholder="email@example.com" keyName="smtp_user" />
 <Field label="رمز عبور" placeholder="********" keyName="smtp_pass" />
 <Field label="ایمیل فرستنده" placeholder="noreply@clubinex.com" keyName="smtp_from" />
 </div>;
 case "sms": return <div className="space-y-4">
 <div className="clay-surface p-4 rounded-2xl space-y-3">
 <h3 className="text-sm font-semibold">تنظیمات پنل پیامکی</h3>
 <p className="text-xs text-muted-foreground">اتصال به پنل‌های پیامکی (کاوه‌نگار، فراز و...).</p>
 </div>
 <Field label="API Key پنل پیامکی" placeholder="کلید API پنل پیامک" keyName="sms_api_key" />
 <Field label="شماره ارسال کننده" placeholder="۱۰۰۰۰۰۰۰۰" keyName="sms_sender" />
 <Field label="آدرس API پنل" placeholder="https://api.kavenegar.com/v1/..." keyName="sms_endpoint" />
 </div>;
 case "notifications": return <div className="space-y-4">
 <div className="clay-surface p-4 rounded-2xl space-y-3">
 <h3 className="text-sm font-semibold">تنظیمات اعلانات</h3>
 <p className="text-xs text-muted-foreground">تنظیم نحوه ارسال اعلانات به کاربران و تیم فروش.</p>
 </div>
 <div className="space-y-3">
  <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-muted/30">
   <input type="checkbox" defaultChecked className="accent-primary" />
   <div>
    <p className="text-sm font-medium">اعلان ایمیلی</p>
    <p className="text-[11px] text-muted-foreground">ارسال ایمیل هنگام ثبت سفارش، تغییر وضعیت و پاسخ تیکت</p>
   </div>
  </label>
  <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-muted/30">
   <input type="checkbox" defaultChecked className="accent-primary" />
   <div>
    <p className="text-sm font-medium">اعلان پیامکی</p>
    <p className="text-[11px] text-muted-foreground">ارسال SMS هنگام ثبت سفارش و تغییر وضعیت</p>
   </div>
  </label>
  <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-muted/30">
   <input type="checkbox" defaultChecked className="accent-primary" />
   <div>
    <p className="text-sm font-medium">اعلان به تیم فروش</p>
    <p className="text-[11px] text-muted-foreground">اطلاع‌رسانی سفارش جدید و پرداخت موفق به ادمین‌ها</p>
   </div>
  </label>
  <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-muted/30">
   <input type="checkbox" defaultChecked className="accent-primary" />
   <div>
    <p className="text-sm font-medium">هشدار موجودی کم</p>
    <p className="text-[11px] text-muted-foreground">اعلان خودکار هنگام کم شدن موجودی محصولات</p>
   </div>
  </label>
  <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-muted/30">
   <input type="checkbox" defaultChecked className="accent-primary" />
   <div>
    <p className="text-sm font-medium">هشدار قیمت بروز نشده</p>
    <p className="text-[11px] text-muted-foreground">اعلان محصولاتی که بیش از ۳۰ روز قیمتشان بروز نشده</p>
   </div>
  </label>
 </div>
 </div>;
 }
 };

 return (
 <div className="space-y-4">
 <h3 className="font-semibold text-sm text-muted-foreground">{sections.find((s) => s.id === section)?.label || section}</h3>
 {renderFields()}
 </div>
 );
}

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
     <div className="clay-card p-6 space-y-4">
       <h3 className="font-semibold text-sm">ایجاد لایسنس جدید</h3>
       <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
         <input value={key} onChange={(e) => setKey(e.target.value)} placeholder="کلید لایسنس" className="clay-input p-3 text-sm outline-none font-mono" />
         <select value={type} onChange={(e) => setType(e.target.value as any)} className="clay-input p-3 text-sm outline-none">
           <option value="permanent">دائمی</option>
           <option value="yearly">سالانه</option>
           <option value="monthly">ماهانه</option>
         </select>
         <button onClick={handleCreate} className="clay-button px-4 py-2 text-sm font-semibold">ایجاد لایسنس</button>
       </div>
     </div>
     <div className="clay-card overflow-hidden">
       <table className="w-full text-sm">
         <thead><tr className="border-b bg-muted/50">
           <th className="p-3 text-right text-xs font-medium text-muted-foreground">کلید</th>
           <th className="p-3 text-center text-xs font-medium text-muted-foreground">نوع</th>
           <th className="p-3 text-center text-xs font-medium text-muted-foreground">انقضا</th>
           <th className="p-3 text-center text-xs font-medium text-muted-foreground">وضعیت</th>
         </tr></thead>
         <tbody>
           {(!licenses || licenses.length === 0) ? (
             <tr><td colSpan={4} className="p-8 text-center text-muted-foreground text-xs">لایسنسی تعریف نشده.</td></tr>
           ) : licenses.map((l: any) => (
             <tr key={l._id} className="border-b hover:bg-muted/30">
               <td className="p-3 font-mono text-xs">{l.key}</td>
               <td className="p-3 text-center text-xs">{l.type === "permanent" ? "دائمی" : l.type === "yearly" ? "سالانه" : "ماهانه"}</td>
               <td className="p-3 text-center text-xs text-muted-foreground">{l.expiryDate ? new Date(l.expiryDate).toLocaleDateString("fa-IR") : "—"}</td>
               <td className="p-3 text-center"><span className={`text-[10px] px-2 py-0.5 rounded-full ${l.isActive ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>{l.isActive ? "فعال" : "غیرفعال"}</span></td>
             </tr>
           ))}
         </tbody>
       </table>
     </div>
   </div>
 );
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
