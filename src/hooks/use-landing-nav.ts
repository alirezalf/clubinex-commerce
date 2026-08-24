/**
 * هوک خواندن تنظیمات نوار ناوبری صفحه اصلی
 * خواندن از دیتابیس با پیش‌فرضهای جامع
 */
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export interface NavItem {
  id: string;
  label: string;
  url: string;
  icon?: string;
  visible: boolean;
  openInNewTab?: boolean;
}

export interface NavRow1Config {
  bgColor: string;
  textColor: string;
  items: NavItem[];
}

export interface NavRow2Config {
  bgColor: string;
  borderColor: string;
  showSearch: boolean;
  searchPlaceholder: string;
  showWishlist: boolean;
  showCart: boolean;
  showAuth: boolean;
  authLabel: string;
  logoLabel: string;
  logoSubLabel: string;
}

export interface NavRow3Config {
  bgColor: string;
  textColor: string;
  activeColor: string;
  leftItems: NavItem[];
  centerLabel: string;
  centerUrl: string;
  rightItems: NavItem[];
}

export interface LandingNavConfig {
  row1: NavRow1Config;
  row2: NavRow2Config;
  row3: NavRow3Config;
}

/** پیش‌فرض ردیف ۱ — نوار ابزار بالا */
const DEFAULT_ROW1: NavRow1Config = {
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

/** پیش‌فرض ردیف ۲ — لوگو + جستجو + دکمه‌ها */
const DEFAULT_ROW2: NavRow2Config = {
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

/** پیش‌فرض ردیف ۳ — منوی دسته‌بندی */
const DEFAULT_ROW3: NavRow3Config = {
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

const CATEGORY = "landingNav";

/**
 * خواندن تنظیمات نوار ناوبری از دیتابیس
 * با پیش‌فرضهای کامل در صورت نبود داده
 */
export function useLandingNav(): LandingNavConfig {
  const settings = useQuery(api.settings.getByCategory, { category: CATEGORY });

  if (!settings) {
    return { row1: DEFAULT_ROW1, row2: DEFAULT_ROW2, row3: DEFAULT_ROW3 };
  }

  const findVal = (key: string) => settings.find((s) => s.key === key)?.value;

  const row1Raw = findVal("navRow1");
  const row2Raw = findVal("navRow2");
  const row3Raw = findVal("navRow3");

  /** ادغام با پیش‌فرض — فیلدهای جدید را اضافه می‌کند */
  const mergeRow1 = (raw: any): NavRow1Config => {
    if (!raw || typeof raw !== "object") return DEFAULT_ROW1;
    return {
      bgColor: raw.bgColor || DEFAULT_ROW1.bgColor,
      textColor: raw.textColor || DEFAULT_ROW1.textColor,
      items: Array.isArray(raw.items) && raw.items.length > 0
        ? raw.items.map((item: any) => ({
            id: item.id || Math.random().toString(36).slice(2, 8),
            label: item.label || "",
            url: item.url || "#",
            icon: item.icon || "",
            visible: item.visible !== false,
            openInNewTab: item.openInNewTab || false,
          }))
        : DEFAULT_ROW1.items,
    };
  };

  const mergeRow2 = (raw: any): NavRow2Config => {
    if (!raw || typeof raw !== "object") return DEFAULT_ROW2;
    return {
      bgColor: raw.bgColor || DEFAULT_ROW2.bgColor,
      borderColor: raw.borderColor || DEFAULT_ROW2.borderColor,
      showSearch: raw.showSearch !== false,
      searchPlaceholder: raw.searchPlaceholder || DEFAULT_ROW2.searchPlaceholder,
      showWishlist: raw.showWishlist !== false,
      showCart: raw.showCart !== false,
      showAuth: raw.showAuth !== false,
      authLabel: raw.authLabel || DEFAULT_ROW2.authLabel,
      logoLabel: raw.logoLabel || DEFAULT_ROW2.logoLabel,
      logoSubLabel: raw.logoSubLabel ?? DEFAULT_ROW2.logoSubLabel,
    };
  };

  const mergeRow3 = (raw: any): NavRow3Config => {
    if (!raw || typeof raw !== "object") return DEFAULT_ROW3;
    return {
      bgColor: raw.bgColor || DEFAULT_ROW3.bgColor,
      textColor: raw.textColor || DEFAULT_ROW3.textColor,
      activeColor: raw.activeColor || DEFAULT_ROW3.activeColor,
      leftItems: Array.isArray(raw.leftItems) && raw.leftItems.length > 0
        ? raw.leftItems.map((item: any) => ({
            id: item.id || Math.random().toString(36).slice(2, 8),
            label: item.label || "",
            url: item.url || "#",
            icon: item.icon || "",
            visible: item.visible !== false,
          }))
        : DEFAULT_ROW3.leftItems,
      centerLabel: raw.centerLabel || DEFAULT_ROW3.centerLabel,
      centerUrl: raw.centerUrl || DEFAULT_ROW3.centerUrl,
      rightItems: Array.isArray(raw.rightItems) ? raw.rightItems.map((item: any) => ({
        id: item.id || Math.random().toString(36).slice(2, 8),
        label: item.label || "",
        url: item.url || "#",
        icon: item.icon || "",
        visible: item.visible !== false,
      })) : DEFAULT_ROW3.rightItems,
    };
  };

  return {
    row1: mergeRow1(row1Raw),
    row2: mergeRow2(row2Raw),
    row3: mergeRow3(row3Raw),
  };
}
