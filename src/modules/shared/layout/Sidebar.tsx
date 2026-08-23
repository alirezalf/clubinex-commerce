import { useState, useEffect, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { useAppName } from "@/hooks/use-app-name";
import { applySidebarTheme, getCurrentSidebarTheme } from "@/config/sidebar-themes";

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

export function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const location = useLocation();
  const { user } = useAuth();
  const appName = useAppName();
  const navigate = useNavigate();

  // اعمال تم سایدبار هنگام بارگذاری و تغییر
  useEffect(() => {
    const themeId = getCurrentSidebarTheme();
    applySidebarTheme(themeId);

    // گوش دادن به تغییرات تم
    const interval = setInterval(() => {
      const current = getCurrentSidebarTheme();
      applySidebarTheme(current);
    }, 500);
    return () => clearInterval(interval);
  }, []);

  // وضعیت باز/بسته گروه‌ها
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

  // جستجو
  const [searchQuery, setSearchQuery] = useState("");

  const filteredGroups = useMemo(() => {
    if (!searchQuery.trim()) return NAV_GROUPS;
    const q = searchQuery.toLowerCase();
    return NAV_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => item.label.toLowerCase().includes(q) || item.to.toLowerCase().includes(q)
      ),
    })).filter((group) => group.items.length > 0);
  }, [searchQuery]);

  const userInitial = user?.name?.[0] || user?.email?.[0] || "ک";

  return (
    <aside
      className="h-full border-l flex flex-col overflow-hidden transition-all duration-300"
      style={{
        background: "var(--sb-bg)",
        color: "var(--sb-text)",
        borderLeftColor: "var(--sb-border)",
        width: isOpen ? "16rem" : "0",
        borderLeftWidth: isOpen ? "1px" : "0",
      }}
    >
      <div className={`min-w-[16rem] h-full flex flex-col ${isOpen ? "" : "invisible"}`}>
        {/* ── عنوان برنامه ── */}
        <Link
          to="/dashboard"
          className="flex items-center gap-2.5 px-4 py-3.5 transition-colors"
          style={{ borderBottom: "1px solid var(--sb-border)" }}
        >
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold"
            style={{ background: "var(--sb-logo-bg)", color: "var(--sb-logo-text)" }}
          >
            {appName?.[0] || "C"}
          </div>
          <span className="text-sm font-bold truncate" style={{ color: "var(--sb-text)" }}>
            {appName || "Clubinex"}
          </span>
        </Link>

        {/* ── بخش کاربر ── */}
        <Link
          to="/dashboard/profile"
          className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors"
          style={{ borderBottom: "1px solid var(--sb-border)" }}
        >
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name || ""} className="w-9 h-9 rounded-full object-cover" />
          ) : (
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ background: "var(--sb-logo-bg)", color: "var(--sb-logo-text)" }}
            >
              {userInitial}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate" style={{ color: "var(--sb-text)" }}>
              {user?.name || "کاربر"}
            </p>
            <p className="text-[11px] truncate" style={{ color: "var(--sb-text-muted)" }}>
              {user?.email || ""}
            </p>
          </div>
        </Link>

        {/* ── جستجو ── */}
        <div className="px-3 py-2.5">
          <div className="relative">
            <span
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs pointer-events-none"
              style={{ color: "var(--sb-text-muted)" }}
            >
              🔍
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو..."
              className="h-8 w-full pr-7 pl-3 text-xs outline-none transition-colors"
              style={{
                background: "var(--sb-search-bg)",
                color: "var(--sb-search-text)",
                borderRadius: "var(--sb-item-radius)",
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute left-2 top-1/2 -translate-y-1/2 text-xs"
                style={{ color: "var(--sb-text-muted)" }}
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
            scrollbarColor: "var(--sb-scrollbar) var(--sb-scroll-bg)",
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
                  className="w-full flex items-center justify-between px-3 py-2 text-[11px] font-semibold uppercase tracking-wider transition-colors"
                  style={{
                    color: hasActive ? "var(--sb-active-text)" : "var(--sb-group-label)",
                    borderRadius: "var(--sb-item-radius)",
                  }}
                >
                  <span>{group.label}</span>
                  <span
                    className="text-[10px] transition-transform duration-200"
                    style={{
                      color: "var(--sb-text-muted)",
                      transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                  >
                    ▾
                  </span>
                </button>

                {/* ── آیتم‌های گروه ── */}
                {isExpanded && (
                  <div className="mt-0.5" style={{ gap: "var(--sb-item-gap)", display: "flex", flexDirection: "column" }}>
                    {group.items.map((item) => {
                      const isActive = location.pathname === item.to;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          className="flex items-center gap-2.5 text-[13px] transition-all duration-150"
                          style={{
                            color: isActive ? "var(--sb-active-text)" : "var(--sb-text)",
                            background: isActive ? "var(--sb-active-bg)" : "transparent",
                            fontWeight: isActive ? 600 : 400,
                            padding: "var(--sb-item-padding)",
                            borderRadius: "var(--sb-item-radius)",
                          }}
                          onMouseEnter={(e) => {
                            if (!isActive) e.currentTarget.style.background = "var(--sb-hover-bg)";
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
