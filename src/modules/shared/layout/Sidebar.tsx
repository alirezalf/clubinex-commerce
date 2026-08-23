import { useState, useEffect, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { useAppName } from "@/hooks/use-app-name";

const STORAGE_KEY = "sidebar_groups";

interface SidebarGroup {
  id: string;
  label: string;
  items: { to: string; icon: string; label: string }[];
}

const NAV_GROUPS: SidebarGroup[] = [
  {
    id: "home",
    label: "خانه",
    items: [{ to: "/dashboard", icon: "🏠", label: "داشبورد" }],
  },
  {
    id: "shop",
    label: "فروشگاه",
    items: [
      { to: "/dashboard/products", icon: "📦", label: "محصولات" },
      { to: "/dashboard/categories", icon: "📂", label: "دسته‌بندی‌ها" },
      { to: "/dashboard/features", icon: "⚙️", label: "ویژگی محصولات" },
      { to: "/dashboard/compare", icon: "⚖️", label: "مقایسه محصولات" },
      { to: "/dashboard/brands", icon: "🏷️", label: "برندها" },
    ],
  },
  {
    id: "sales",
    label: "فروش و سفارشات",
    items: [
      { to: "/dashboard/orders", icon: "🛒", label: "سفارشات" },
      { to: "/dashboard/cart", icon: "🧺", label: "سبد خرید" },
      { to: "/dashboard/checkout", icon: "💳", label: "تسویه حساب" },
      { to: "/dashboard/discounts", icon: "🎁", label: "تخفیف‌ها" },
      { to: "/dashboard/shipping", icon: "🚚", label: "روش ارسال" },
      { to: "/dashboard/bookings", icon: "📅", label: "نوبت‌دهی و رزرو" },
    ],
  },
  {
    id: "communication",
    label: "ارتباطات",
    items: [
      { to: "/dashboard/users", icon: "👥", label: "کاربران" },
      { to: "/dashboard/tickets", icon: "🎫", label: "تیکت و پشتیبانی" },
      { to: "/dashboard/chat", icon: "💬", label: "چت زنده" },
      { to: "/dashboard/notifications", icon: "🔔", label: "اعلان‌ها" },
    ],
  },
  {
    id: "reports",
    label: "گزارش‌ها",
    items: [
      { to: "/dashboard/reports", icon: "📊", label: "گزارش‌ها و تحلیل" },
      { to: "/dashboard/blog", icon: "📰", label: "بلاگ و اخبار" },
    ],
  },
  {
    id: "system",
    label: "مدیریت سیستم",
    items: [
      { to: "/dashboard/roles", icon: "🔐", label: "نقش‌ها و دسترسی" },
      { to: "/dashboard/templates", icon: "📝", label: "قالب‌ها" },
      { to: "/dashboard/profile", icon: "👤", label: "پروفایل من" },
      { to: "/dashboard/settings", icon: "⚙️", label: "تنظیمات" },
    ],
  },
];

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

/**
 * تم‌های سایدبار — هر تم تمام ویژگی‌های بصری را تغییر می‌دهد
 */
const SIDEBAR_THEMES: Record<string, {
  bg: string;
  text: string;
  textMuted: string;
  border: string;
  searchBg: string;
  searchText: string;
  groupLabel: string;
  activeBg: string;
  activeText: string;
  hoverBg: string;
  logoBg: string;
  logoText: string;
  scrollbarThumb: string;
  scrollBg: string;
}> = {
  "sidebar-light": {
    bg: "#ffffff",
    text: "#374151",
    textMuted: "#9ca3af",
    border: "#e5e7eb",
    searchBg: "#f3f4f6",
    searchText: "#6b7280",
    groupLabel: "#9ca3af",
    activeBg: "#eef2ff",
    activeText: "#4f46e5",
    hoverBg: "#f9fafb",
    logoBg: "#4f46e5",
    logoText: "#ffffff",
    scrollbarThumb: "#d1d5db",
    scrollBg: "transparent",
  },
  "sidebar-dark": {
    bg: "linear-gradient(180deg, #0f172a, #1e293b)",
    text: "#cbd5e1",
    textMuted: "#64748b",
    border: "rgba(255,255,255,0.06)",
    searchBg: "rgba(255,255,255,0.07)",
    searchText: "#94a3b8",
    groupLabel: "#475569",
    activeBg: "rgba(99,102,241,0.2)",
    activeText: "#818cf8",
    hoverBg: "rgba(255,255,255,0.05)",
    logoBg: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    logoText: "#ffffff",
    scrollbarThumb: "rgba(255,255,255,0.1)",
    scrollBg: "rgba(255,255,255,0.02)",
  },
  "sidebar-gradient": {
    bg: "linear-gradient(160deg, #4f46e5, #7c3aed, #9333ea)",
    text: "rgba(255,255,255,0.9)",
    textMuted: "rgba(255,255,255,0.4)",
    border: "rgba(255,255,255,0.1)",
    searchBg: "rgba(255,255,255,0.12)",
    searchText: "rgba(255,255,255,0.7)",
    groupLabel: "rgba(255,255,255,0.35)",
    activeBg: "rgba(255,255,255,0.18)",
    activeText: "#ffffff",
    hoverBg: "rgba(255,255,255,0.08)",
    logoBg: "rgba(255,255,255,0.15)",
    logoText: "#ffffff",
    scrollbarThumb: "rgba(255,255,255,0.15)",
    scrollBg: "rgba(255,255,255,0.03)",
  },
};

export function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const location = useLocation();
  const { user } = useAuth();
  const appName = useAppName();
  const [sidebarThemeId, setSidebarThemeId] = useState(() => localStorage.getItem("clubinex-sidebar-theme") || "sidebar-light");

  // گوش دادن به تغییرات تم سایدبار
  useEffect(() => {
    const interval = setInterval(() => {
      const current = localStorage.getItem("clubinex-sidebar-theme") || "sidebar-light";
      setSidebarThemeId((prev) => (prev !== current ? current : prev));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  // رنگ سفارشی سایدبار از settings
  const [customSidebarColor, setCustomSidebarColor] = useState(() => {
    const v = getComputedStyle(document.documentElement).getPropertyValue("--sidebar-bg").trim();
    return v && v !== "var(--background)" ? v : "";
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const v = getComputedStyle(document.documentElement).getPropertyValue("--sidebar-bg").trim();
      setCustomSidebarColor((prev) => {
        const next = v && v !== "var(--background)" ? v : "";
        return next !== prev ? next : prev;
      });
    }, 300);
    return () => clearInterval(interval);
  }, []);

  const t = SIDEBAR_THEMES[sidebarThemeId] || SIDEBAR_THEMES["sidebar-light"];
  const effectiveBg = customSidebarColor || t.bg;

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    const defaults: Record<string, boolean> = {};
    NAV_GROUPS.forEach((g) => (defaults[g.id] = true));
    return defaults;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expandedGroups));
  }, [expandedGroups]);

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const filteredGroups = useMemo(() => {
    if (!searchQuery.trim()) return NAV_GROUPS;
    const q = searchQuery.toLowerCase();
    return NAV_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) => item.label.toLowerCase().includes(q) || item.to.toLowerCase().includes(q)),
    })).filter((group) => group.items.length > 0);
  }, [searchQuery]);

  const userInitial = user?.name?.[0] || user?.email?.[0] || "ک";

  return (
    <aside
      style={{
        background: effectiveBg,
        color: t.text,
        borderLeftColor: t.border,
      }}
      className={`h-full border-l flex flex-col overflow-hidden transition-all duration-300 ${
        isOpen ? "w-64" : "w-0 border-l-0"
      }`}
    >
      <div className={`min-w-[16rem] h-full flex flex-col ${isOpen ? "" : "invisible"}`}>
        {/* ── عنوان برنامه ── */}
        <Link
          to="/dashboard"
          className="flex items-center gap-2.5 px-4 py-3.5 border-b transition-colors"
          style={{ borderColor: t.border }}
        >
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold"
            style={{ background: t.logoBg, color: t.logoText }}
          >
            {appName?.[0] || "C"}
          </div>
          <span className="text-sm font-bold truncate" style={{ color: t.text }}>
            {appName || "Clubinex"}
          </span>
        </Link>

        {/* ── بخش کاربر ── */}
        <Link
          to="/dashboard/profile"
          className="flex items-center gap-3 px-4 py-3 border-b cursor-pointer transition-colors"
          style={{ borderColor: t.border }}
        >
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name || ""} className="w-9 h-9 rounded-full object-cover" />
          ) : (
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ background: t.logoBg, color: t.logoText }}
            >
              {userInitial}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate" style={{ color: t.text }}>
              {user?.name || "کاربر"}
            </p>
            <p className="text-[11px] truncate" style={{ color: t.textMuted }}>
              {user?.email || ""}
            </p>
          </div>
        </Link>

        {/* ── جستجو ── */}
        <div className="px-3 py-2.5">
          <div className="relative">
            <span
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs pointer-events-none"
              style={{ color: t.textMuted }}
            >
              🔍
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو..."
              className="h-8 w-full pr-7 pl-3 text-xs outline-none rounded-lg transition-colors"
              style={{ background: t.searchBg, color: t.searchText }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute left-2 top-1/2 -translate-y-1/2 text-xs"
                style={{ color: t.textMuted }}
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* ── ناوبری ── */}
        <nav
          className="flex-1 overflow-y-auto py-2 px-2"
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: `${t.scrollbarThumb} transparent`,
          }}
        >
          {filteredGroups.map((group) => {
            const isExpanded = expandedGroups[group.id] !== false;
            const hasActive = group.items.some((item) => location.pathname === item.to);

            return (
              <div key={group.id} className="mb-1">
                {/* ── عنوان گروه ── */}
                <button
                  onClick={() => toggleGroup(group.id)}
                  className="w-full flex items-center justify-between px-3 py-2 text-[11px] font-semibold uppercase tracking-wider rounded-lg transition-colors"
                  style={{ color: hasActive ? t.activeText : t.groupLabel }}
                >
                  <span>{group.label}</span>
                  <span
                    className="text-[10px] transition-transform duration-200"
                    style={{
                      color: t.textMuted,
                      transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                  >
                    ▾
                  </span>
                </button>

                {/* ── آیتم‌های گروه ── */}
                {isExpanded && (
                  <div className="mt-0.5 space-y-0.5">
                    {group.items.map((item) => {
                      const isActive = location.pathname === item.to;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          className="flex items-center gap-2.5 px-3 py-2 text-[13px] rounded-lg transition-all duration-150"
                          style={{
                            color: isActive ? t.activeText : t.text,
                            background: isActive ? t.activeBg : "transparent",
                            fontWeight: isActive ? 600 : 400,
                          }}
                          onMouseEnter={(e) => {
                            if (!isActive) e.currentTarget.style.background = t.hoverBg;
                          }}
                          onMouseLeave={(e) => {
                            if (!isActive) e.currentTarget.style.background = "transparent";
                          }}
                        >
                          <span className="text-base">{item.icon}</span>
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
