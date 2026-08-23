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

const SIDEBAR_THEMES: Record<string, { bg: string; text: string; hover: string; active: string }> = {
  "sidebar-light": { bg: "var(--background)", text: "var(--foreground)", hover: "var(--muted)", active: "var(--accent)" },
  "sidebar-dark": { bg: "#111827", text: "#e5e7eb", hover: "#1f2937", active: "#312e81" },
  "sidebar-gradient": { bg: "linear-gradient(180deg, #4f46e5, #7c3aed)", text: "#ffffff", hover: "rgba(255,255,255,0.1)", active: "rgba(255,255,255,0.2)" },
};

export function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const location = useLocation();
  const { user } = useAuth();
  const appName = useAppName();
  const [sidebarThemeId, setSidebarThemeId] = useState(() => localStorage.getItem("clubinex-sidebar-theme") || "sidebar-light");

  // گوش دادن به تغییرات تم سایدبار
  useEffect(() => {
    const handleStorage = () => {
      const newVal = localStorage.getItem("clubinex-sidebar-theme") || "sidebar-light";
      setSidebarThemeId(newVal);
    };
    window.addEventListener("storage", handleStorage);
    // polling for same-tab changes
    const interval = setInterval(() => {
      const current = localStorage.getItem("clubinex-sidebar-theme") || "sidebar-light";
      setSidebarThemeId((prev) => (prev !== current ? current : prev));
    }, 500);
    return () => { window.removeEventListener("storage", handleStorage); clearInterval(interval); };
  }, []);

  // رنگ سفارشی سایدبار از settings
  const [customSidebarColor, setCustomSidebarColor] = useState(() => {
    const v = getComputedStyle(document.documentElement).getPropertyValue("--sidebar-bg").trim();
    return v && v !== 'var(--background)' ? v : '';
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const v = getComputedStyle(document.documentElement).getPropertyValue("--sidebar-bg").trim();
      setCustomSidebarColor((prev) => {
        const next = v && v !== 'var(--background)' ? v : '';
        return next !== prev ? next : prev;
      });
    }, 300);
    return () => clearInterval(interval);
  }, []);

  const sidebarTheme = SIDEBAR_THEMES[sidebarThemeId] || SIDEBAR_THEMES["sidebar-light"];
  const isDarkSidebar = sidebarThemeId === "sidebar-dark" || sidebarThemeId === "sidebar-gradient";

  // اگر رنگ سفارشی باشد، اولویت با آن
  const effectiveSidebarBg = customSidebarColor || sidebarTheme.bg;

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

  // Filter navigation items based on search
  const filteredGroups = useMemo(() => {
    if (!searchQuery.trim()) return NAV_GROUPS;
    const q = searchQuery.toLowerCase();
    return NAV_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) => item.label.toLowerCase().includes(q) || item.to.toLowerCase().includes(q)),
    })).filter((group) => group.items.length > 0);
  }, [searchQuery]);

  const userInitial = user?.name?.[0] || user?.email?.[0] || "ک";

  // ساخت استایل‌های داینامیک سایدبار
  const sidebarStyle: React.CSSProperties = {
    background: effectiveSidebarBg,
    color: sidebarTheme.text,
  };

  return (
    <aside
      style={sidebarStyle}
      className={`h-full border-l border-border/20 flex flex-col overflow-hidden transition-all duration-300 ${
        isOpen ? "w-64" : "w-0 border-l-0"
      }`}
    >
      <div className={`min-w-[16rem] h-full flex flex-col ${isOpen ? "" : "invisible"}`}>
        {/* عنوان برنامه */}
        <Link to="/dashboard" className="flex items-center gap-2.5 px-4 py-3 border-b transition-colors" style={{ borderColor: isDarkSidebar && !customSidebarColor ? "rgba(255,255,255,0.1)" : "var(--border)" }}>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm" style={{ background: isDarkSidebar && !customSidebarColor ? "rgba(255,255,255,0.15)" : "var(--primary)", color: isDarkSidebar && !customSidebarColor ? "#fff" : "var(--primary-foreground)" }}>
            {appName?.[0] || "C"}
          </div>
          <span className="text-sm font-bold truncate" style={{ color: isDarkSidebar && !customSidebarColor ? sidebarTheme.text : undefined }}>{appName || "Clubinex"}</span>
        </Link>

        {/* User section */}
        <Link to="/dashboard/profile" className="flex items-center gap-3 p-4 border-b cursor-pointer transition-colors" style={{ borderColor: isDarkSidebar && !customSidebarColor ? "rgba(255,255,255,0.1)" : "var(--border)" }}>
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name || ""} className="w-10 h-10 rounded-full object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: isDarkSidebar ? "rgba(255,255,255,0.15)" : "var(--primary)", color: isDarkSidebar ? sidebarTheme.text : "var(--primary-foreground)" }}>{userInitial}</div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{user?.name || "کاربر"}</p>
            <p className="text-[11px] truncate" style={{ opacity: 0.6 }}>{user?.email || ""}</p>
          </div>
        </Link>

        {/* Search */}
        <div className="px-3 py-2">
          <div className="relative">
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs pointer-events-none opacity-50">🔍</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو..."
              className="h-8 w-full pr-7 pl-3 text-xs outline-none rounded-lg transition-colors"
              style={{ background: isDarkSidebar && !customSidebarColor ? "rgba(255,255,255,0.1)" : "var(--muted)", color: sidebarTheme.text }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto sidebar-scroll py-2 px-2">
          {filteredGroups.map((group) => {
            const isExpanded = expandedGroups[group.id] !== false;
            const hasActive = group.items.some((item) => location.pathname === item.to);

            return (
              <div key={group.id} className="mb-1">
                <button
                  onClick={() => toggleGroup(group.id)}
                  className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-lg transition-colors"
                  style={{ color: hasActive ? "var(--primary)" : sidebarTheme.text, opacity: hasActive ? 1 : 0.7 }}
                >
                  <span>{group.label}</span>
                  <span className={`text-[10px] transition-transform ${isExpanded ? "rotate-180" : ""}`}>▾</span>
                </button>

                {isExpanded && (
                  <div className="mt-0.5 space-y-0.5">
                    {group.items.map((item) => {
                      const isActive = location.pathname === item.to;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs rounded-lg transition-all"
                          style={{
                            color: isActive ? "var(--primary)" : sidebarTheme.text,
                            background: isActive ? sidebarTheme.active : "transparent",
                            fontWeight: isActive ? 600 : 400,
                          }}
                          onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = sidebarTheme.hover; }}
                          onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = "transparent"; }}
                        >
                          <span>{item.icon}</span>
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
