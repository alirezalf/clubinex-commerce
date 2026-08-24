/**
 * بخش تنظیمات نوار ناوبری صفحه اصلی
 * — ویرایش ۳ ردیف: نوار ابزار بالا + لوگو/جستجو + منوی دسته‌بندی
 * — رنگ‌ها، آیتم‌ها، نمایش/مخفی‌سازی، لینک‌ها و آیکون‌ها
 */
import { useState, useCallback } from "react";
import { Plus, Trash2, GripVertical, Eye, EyeOff, ExternalLink, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { useSettings } from "../hooks/use-settings";
import { SaveButton, SectionHeader, ColorPicker, Toggle } from "../components/SettingsUI";
import type { NavItem } from "@/hooks/use-landing-nav";

const CATEGORY = "landingNav";

/** آیکون‌های قابل انتخاب */
const AVAILABLE_ICONS = [
  { value: "", label: "بدون آیکون" },
  { value: "Phone", label: "📞 تلفن" },
  { value: "Mail", label: "📧 ایمیل" },
  { value: "Instagram", label: "📸 اینستاگرام" },
  { value: "MessageCircle", label: "💬 تلگرام" },
  { value: "Package", label: "📦 بسته" },
  { value: "Info", label: "ℹ️ اطلاعات" },
  { value: "Newspaper", label: "📰 خبر" },
  { value: "ShoppingBag", label: "🛍️ فروشگاه" },
  { value: "MapPin", label: "📍 موقعیت" },
  { value: "Clock", label: "🕐 ساعت" },
  { value: "Star", label: "⭐ ستاره" },
  { value: "Heart", label: "❤️ علاقه‌مندی" },
  { value: "Shield", label: "🛡️ امنیت" },
  { value: "Award", label: "🏆 جایزه" },
  { value: "Truck", label: "🚚 ارسال" },
  { value: "Headphones", label: "🎧 پشتیبانی" },
  { value: "Globe", label: "🌐 جهانی" },
  { value: "CreditCard", label: "💳 پرداخت" },
  { value: "Tag", label: "🏷️ برچسب" },
];

/** ویرایشگر یک آیتم نوار */
function NavItemEditor({
  item,
  onChange,
  onRemove,
  showIcon = true,
}: {
  item: NavItem;
  onChange: (item: NavItem) => void;
  onRemove: () => void;
  showIcon?: boolean;
}) {
  return (
    <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/30 border border-border/50 group hover:border-primary/20 transition-all">
      <GripVertical className="h-4 w-4 text-muted-foreground/30 shrink-0 cursor-grab" />
      <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
        <input
          value={item.label}
          onChange={(e) => onChange({ ...item, label: e.target.value })}
          placeholder="عنوان"
          className="rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/10"
        />
        <input
          value={item.url}
          onChange={(e) => onChange({ ...item, url: e.target.value })}
          placeholder="آدرس لینک"
          dir="ltr"
          className="rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/10"
        />
        {showIcon && (
          <select
            value={item.icon || ""}
            onChange={(e) => onChange({ ...item, icon: e.target.value })}
            className="rounded-lg border border-border bg-card px-2 py-1.5 text-xs outline-none focus:border-primary/40"
          >
            {AVAILABLE_ICONS.map((ic) => (
              <option key={ic.value} value={ic.value}>{ic.label}</option>
            ))}
          </select>
        )}
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => onChange({ ...item, visible: !item.visible })}
          className={`p-1.5 rounded-lg transition-colors ${item.visible ? "text-emerald-500 hover:bg-emerald-50" : "text-muted-foreground hover:bg-muted"}`}
          title={item.visible ? "نمایش" : "مخفی"}
        >
          {item.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
        </button>
        <button
          onClick={() => onChange({ ...item, openInNewTab: !item.openInNewTab })}
          className={`p-1.5 rounded-lg transition-colors ${item.openInNewTab ? "text-blue-500 hover:bg-blue-50" : "text-muted-foreground hover:bg-muted"}`}
          title={item.openInNewTab ? "در تب جدید" : "در همین تب"}
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </button>
        <button onClick={onRemove} className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-50 transition-colors" title="حذف">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/** ویرایشگر لیست آیتم‌ها */
function NavItemsList({
  items,
  onChange,
  title,
  showIcons = true,
}: {
  items: NavItem[];
  onChange: (items: NavItem[]) => void;
  title: string;
  showIcons?: boolean;
}) {
  const addItem = () => {
    onChange([
      ...items,
      { id: Math.random().toString(36).slice(2, 8), label: "", url: "#", icon: "", visible: true },
    ]);
  };

  const updateItem = (index: number, item: NavItem) => {
    const next = [...items];
    next[index] = item;
    onChange(next);
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h5 className="text-xs font-semibold text-muted-foreground">{title}</h5>
        <button onClick={addItem} className="flex items-center gap-1 text-[11px] text-primary hover:text-primary/80 font-medium transition-colors">
          <Plus className="h-3 w-3" /> افزودن
        </button>
      </div>
      <div className="space-y-1.5">
        {items.map((item, i) => (
          <NavItemEditor key={item.id || i} item={item} onChange={(it) => updateItem(i, it)} onRemove={() => removeItem(i)} showIcon={showIcons} />
        ))}
        {items.length === 0 && (
          <p className="text-[11px] text-muted-foreground text-center py-3">آیتمی وجود ندارد. روی «افزودن» کلیک کنید.</p>
        )}
      </div>
    </div>
  );
}

/** بخش اصلی تنظیمات نوار ناوبری */
export default function LandingNavSection() {
  const { getVal, setVal, handleSaveAll, isSaving } = useSettings(CATEGORY);

  // ── ردیف ۱ ──
  const row1 = (() => {
    try { return JSON.parse(getVal("navRow1") || "null"); } catch { return null; }
  })() || {
    bgColor: "#111827",
    textColor: "#d1d5db",
    items: [
      { id: "phone", label: "۰۲۱-۱۲۳۴۵۶۷۸", url: "tel:02112345678", icon: "Phone", visible: true },
      { id: "email", label: "support@clubinex.com", url: "mailto:support@clubinex.com", icon: "Mail", visible: true },
      { id: "instagram", label: "اینستاگرام", url: "https://instagram.com/clubinex", icon: "Instagram", visible: true },
      { id: "telegram", label: "تلگرام", url: "https://t.me/clubinex", icon: "MessageCircle", visible: true },
      { id: "track-order", label: "پیگیری سفارش", url: "/track-order", icon: "Package", visible: true },
    ],
  };

  const [row1State, setRow1State] = useState(row1);
  const [row1Open, setRow1Open] = useState(true);

  const saveRow1 = useCallback(() => {
    setVal("navRow1", JSON.stringify(row1State));
  }, [row1State, setVal]);

  // ── ردیف ۲ ──
  const row2 = (() => {
    try { return JSON.parse(getVal("navRow2") || "null"); } catch { return null; }
  })() || {
    bgColor: "#ffffff",
    borderColor: "#f3f4f6",
    showSearch: true,
    searchPlaceholder: "چی میخوای پیدا کنی؟",
    showWishlist: true,
    showCart: true,
    showAuth: true,
    authLabel: "ورود / ثبت‌نام",
    logoLabel: "فروشگاه آنلاین",
    logoSubLabel: "",
  };

  const [row2State, setRow2State] = useState(row2);
  const [row2Open, setRow2Open] = useState(false);

  const saveRow2 = useCallback(() => {
    setVal("navRow2", JSON.stringify(row2State));
  }, [row2State, setVal]);

  // ── ردیف ۳ ──
  const row3 = (() => {
    try { return JSON.parse(getVal("navRow3") || "null"); } catch { return null; }
  })() || {
    bgColor: "#ffffff",
    textColor: "#4b5563",
    activeColor: "#6366f1",
    leftItems: [
      { id: "about", label: "درباره ما", url: "/about", icon: "Info", visible: true },
      { id: "contact", label: "تماس با ما", url: "/contact", icon: "Phone", visible: true },
      { id: "blog", label: "بلاگ", url: "/blog", icon: "Newspaper", visible: true },
    ],
    centerLabel: "فروشگاه",
    centerUrl: "/products",
    rightItems: [],
  };

  const [row3State, setRow3State] = useState(row3);
  const [row3Open, setRow3Open] = useState(false);

  const saveRow3 = useCallback(() => {
    setVal("navRow3", JSON.stringify(row3State));
  }, [row3State, setVal]);

  /** ذخیره همه */
  const handleSave = async () => {
    saveRow1();
    saveRow2();
    saveRow3();
    await handleSaveAll();
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="ناوبری صفحه اصلی"
        description="سفارشی‌سازی کامل ۳ ردیف نوار ناوبری: رنگ‌ها، آیتم‌ها، لینک‌ها و نمایش/مخفی‌سازی."
        gradient="from-blue-50 to-indigo-50 border-blue-200/50"
      />

      {/* ══════ ردیف ۱: نوار ابزار بالا ══════ */}
      <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
        <button
          onClick={() => setRow1Open(!row1Open)}
          className="w-full flex items-center justify-between px-5 py-4 hover:bg-muted/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gray-900 flex items-center justify-center text-white text-xs font-bold">۱</div>
            <div className="text-right">
              <h4 className="text-sm font-semibold">ردیف ۱ — نوار ابزار بالا</h4>
              <p className="text-[11px] text-muted-foreground">شماره تلفن، ایمیل، شبکه‌های اجتماعی، پیگیری سفارش</p>
            </div>
          </div>
          {row1Open ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
        </button>

        {row1Open && (
          <div className="px-5 pb-5 space-y-4 border-t border-border/30 pt-4">
            {/* رنگ‌ها */}
            <div className="grid grid-cols-2 gap-3">
              <ColorPicker
                label="رنگ پس‌زمینه"
                value={row1State.bgColor}
                onChange={(v) => setRow1State((p: any) => ({ ...p, bgColor: v }))}
              />
              <ColorPicker
                label="رنگ متن"
                value={row1State.textColor}
                onChange={(v) => setRow1State((p: any) => ({ ...p, textColor: v }))}
              />
            </div>
            {/* آیتم‌ها */}
            <NavItemsList
              items={row1State.items}
              onChange={(items) => setRow1State((p: any) => ({ ...p, items }))}
              title="آیتم‌های نوار بالا (سمت راست و چپ)"
              showIcons
            />
            {/* پیش‌نمایش */}
            <div className="rounded-xl overflow-hidden border border-border/50">
              <div className="p-2" style={{ backgroundColor: row1State.bgColor, color: row1State.textColor }}>
                <div className="flex items-center justify-between text-[10px] px-2">
                  <div className="flex items-center gap-3">
                    {row1State.items.filter((i: NavItem) => i.visible).slice(0, 3).map((item: NavItem) => (
                      <span key={item.id} className="hover:text-white transition-colors cursor-pointer">{item.label}</span>
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    {row1State.items.filter((i: NavItem) => i.visible).slice(3).map((item: NavItem) => (
                      <span key={item.id} className="hover:text-white transition-colors cursor-pointer">{item.label}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ══════ ردیف ۲: لوگو + جستجو + دکمه‌ها ══════ */}
      <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
        <button
          onClick={() => setRow2Open(!row2Open)}
          className="w-full flex items-center justify-between px-5 py-4 hover:bg-muted/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-white text-xs font-bold">۲</div>
            <div className="text-right">
              <h4 className="text-sm font-semibold">ردیف ۲ — لوگو، جستجو و دکمه‌ها</h4>
              <p className="text-[11px] text-muted-foreground">لوگو، نوار جستجو، سبد خرید، علاقه‌مندی، دکمه ورود</p>
            </div>
          </div>
          {row2Open ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
        </button>

        {row2Open && (
          <div className="px-5 pb-5 space-y-4 border-t border-border/30 pt-4">
            {/* رنگ‌ها */}
            <div className="grid grid-cols-2 gap-3">
              <ColorPicker
                label="رنگ پس‌زمینه"
                value={row2State.bgColor}
                onChange={(v) => setRow2State((p: any) => ({ ...p, bgColor: v }))}
              />
              <ColorPicker
                label="رنگ حاشیه"
                value={row2State.borderColor}
                onChange={(v) => setRow2State((p: any) => ({ ...p, borderColor: v }))}
              />
            </div>

            {/* تنظیمات لوگو */}
            <div className="space-y-2">
              <h5 className="text-xs font-semibold text-muted-foreground">تنظیمات لوگو</h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">عنوان لوگو (زیر لوگو)</label>
                  <input
                    value={row2State.logoLabel}
                    onChange={(e) => setRow2State((p: any) => ({ ...p, logoLabel: e.target.value }))}
                    placeholder="فروشگاه آنلاین"
                    className="w-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs outline-none focus:border-primary/40"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">زیرنویس لوگو (اختیاری)</label>
                  <input
                    value={row2State.logoSubLabel}
                    onChange={(e) => setRow2State((p: any) => ({ ...p, logoSubLabel: e.target.value }))}
                    placeholder="بهترین کیفیت، بهترین قیمت"
                    className="w-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs outline-none focus:border-primary/40"
                  />
                </div>
              </div>
            </div>

            {/* نوار جستجو */}
            <div className="space-y-2">
              <Toggle
                checked={row2State.showSearch}
                onChange={() => setRow2State((p: any) => ({ ...p, showSearch: !p.showSearch }))}
                label="نمایش نوار جستجو"
                description="نوار جستجوی محصولات در وسط ردیف"
              />
              {row2State.showSearch && (
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">متن جایگزین جستجو</label>
                  <input
                    value={row2State.searchPlaceholder}
                    onChange={(e) => setRow2State((p: any) => ({ ...p, searchPlaceholder: e.target.value }))}
                    placeholder="چی میخوای پیدا کنی؟"
                    className="w-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs outline-none focus:border-primary/40"
                  />
                </div>
              )}
            </div>

            {/* دکمه‌ها */}
            <div className="space-y-2">
              <h5 className="text-xs font-semibold text-muted-foreground">نمایش دکمه‌ها</h5>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Toggle
                  checked={row2State.showWishlist}
                  onChange={() => setRow2State((p: any) => ({ ...p, showWishlist: !p.showWishlist }))}
                  label="علاقه‌مندی‌ها"
                />
                <Toggle
                  checked={row2State.showCart}
                  onChange={() => setRow2State((p: any) => ({ ...p, showCart: !p.showCart }))}
                  label="سبد خرید"
                />
                <Toggle
                  checked={row2State.showAuth}
                  onChange={() => setRow2State((p: any) => ({ ...p, showAuth: !p.showAuth }))}
                  label="دکمه ورود"
                />
              </div>
              {row2State.showAuth && (
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">متن دکمه ورود</label>
                  <input
                    value={row2State.authLabel}
                    onChange={(e) => setRow2State((p: any) => ({ ...p, authLabel: e.target.value }))}
                    placeholder="ورود / ثبت‌نام"
                    className="w-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs outline-none focus:border-primary/40"
                  />
                </div>
              )}
            </div>

            {/* پیش‌نمایش */}
            <div className="rounded-xl overflow-hidden border border-border/50">
              <div className="p-3 flex items-center gap-3" style={{ backgroundColor: row2State.bgColor, borderColor: row2State.borderColor, borderBottom: `1px solid ${row2State.borderColor}` }}>
                <div className="h-8 w-8 rounded-xl bg-primary flex items-center justify-center text-white text-[10px] font-bold shrink-0">C</div>
                <span className="text-xs font-bold text-gray-900 shrink-0">{row2State.logoLabel}</span>
                {row2State.showSearch && (
                  <div className="flex-1 h-7 rounded-xl bg-gray-50 border border-gray-200 flex items-center px-3">
                    <span className="text-[10px] text-gray-400">{row2State.searchPlaceholder}</span>
                  </div>
                )}
                <div className="flex items-center gap-1 shrink-0">
                  {row2State.showWishlist && <span className="text-gray-400 text-xs">♡</span>}
                  {row2State.showCart && <span className="text-gray-400 text-xs">🛒</span>}
                  {row2State.showAuth && (
                    <span className="text-[10px] px-2 py-1 rounded-xl bg-primary text-white font-bold">{row2State.authLabel}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ══════ ردیف ۳: منوی دسته‌بندی ══════ */}
      <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
        <button
          onClick={() => setRow3Open(!row3Open)}
          className="w-full flex items-center justify-between px-5 py-4 hover:bg-muted/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-accent flex items-center justify-center text-white text-xs font-bold">۳</div>
            <div className="text-right">
              <h4 className="text-sm font-semibold">ردیف ۳ — منوی دسته‌بندی و لینک‌ها</h4>
              <p className="text-[11px] text-muted-foreground">آیتم‌های سمت راست، مرکز و سمت چپ با مگامنو</p>
            </div>
          </div>
          {row3Open ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
        </button>

        {row3Open && (
          <div className="px-5 pb-5 space-y-4 border-t border-border/30 pt-4">
            {/* رنگ‌ها */}
            <div className="grid grid-cols-3 gap-3">
              <ColorPicker
                label="رنگ پس‌زمینه"
                value={row3State.bgColor}
                onChange={(v) => setRow3State((p: any) => ({ ...p, bgColor: v }))}
              />
              <ColorPicker
                label="رنگ متن"
                value={row3State.textColor}
                onChange={(v) => setRow3State((p: any) => ({ ...p, textColor: v }))}
              />
              <ColorPicker
                label="رنگ آیتم فعال"
                value={row3State.activeColor}
                onChange={(v) => setRow3State((p: any) => ({ ...p, activeColor: v }))}
              />
            </div>

            {/* آیتم مرکز */}
            <div className="space-y-2">
              <h5 className="text-xs font-semibold text-muted-foreground">آیتم مرکز (دسته اصلی فروشگاه)</h5>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">عنوان</label>
                  <input
                    value={row3State.centerLabel}
                    onChange={(e) => setRow3State((p: any) => ({ ...p, centerLabel: e.target.value }))}
                    placeholder="فروشگاه"
                    className="w-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs outline-none focus:border-primary/40"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">لینک</label>
                  <input
                    value={row3State.centerUrl}
                    onChange={(e) => setRow3State((p: any) => ({ ...p, centerUrl: e.target.value }))}
                    placeholder="/products"
                    dir="ltr"
                    className="w-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs outline-none focus:border-primary/40"
                  />
                </div>
              </div>
            </div>

            {/* آیتم‌های سمت راست */}
            <div className="space-y-2">
              <h5 className="text-xs font-semibold text-muted-foreground">آیتم‌های سمت راست (بعد از دسته اصلی)</h5>
              <p className="text-[10px] text-muted-foreground">دسته‌بندی‌های محصولات خودکار نمایش داده می‌شوند. این آیتم‌ها قبل از آن‌ها قرار می‌گیرند.</p>
              <NavItemsList
                items={row3State.rightItems}
                onChange={(items) => setRow3State((p: any) => ({ ...p, rightItems: items }))}
                title="آیتم‌های سمت راست"
              />
            </div>

            {/* آیتم‌های سمت چپ */}
            <div className="space-y-2">
              <h5 className="text-xs font-semibold text-muted-foreground">آیتم‌های سمت چپ (بعد از دسته‌ها)</h5>
              <NavItemsList
                items={row3State.leftItems}
                onChange={(items) => setRow3State((p: any) => ({ ...p, leftItems: items }))}
                title="آیتم‌های سمت چپ"
              />
            </div>

            {/* پیش‌نمایش */}
            <div className="rounded-xl overflow-hidden border border-border/50">
              <div className="p-2 flex items-center gap-1 px-4" style={{ backgroundColor: row3State.bgColor, color: row3State.textColor }}>
                {/* مرکز */}
                <span className="px-2 py-1 text-[10px] font-bold rounded-lg" style={{ color: row3State.activeColor, backgroundColor: row3State.activeColor + "15" }}>
                  {row3State.centerLabel}
                </span>
                <span className="w-px h-3 bg-gray-200 mx-1" />
                {/* راست */}
                {row3State.rightItems.filter((i: NavItem) => i.visible).map((item: NavItem) => (
                  <span key={item.id} className="px-2 py-1 text-[10px] font-medium rounded-lg hover:bg-gray-100 cursor-pointer">{item.label}</span>
                ))}
                <span className="w-px h-3 bg-gray-200 mx-1" />
                {/* چپ */}
                {row3State.leftItems.filter((i: NavItem) => i.visible).map((item: NavItem) => (
                  <span key={item.id} className="px-2 py-1 text-[10px] font-medium rounded-lg hover:bg-gray-100 cursor-pointer">{item.label}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <SaveButton onClick={handleSave} loading={isSaving} />
    </div>
  );
}
