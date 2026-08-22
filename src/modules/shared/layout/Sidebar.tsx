import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "@/hooks/use-auth";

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

  const userInitial = user?.name?.[0] || user?.email?.[0] || "ک";

  return (
    <aside
      className={`h-full bg-background border-l border-border flex flex-col overflow-hidden transition-all duration-300 ${
        isOpen ? "w-64" : "w-0 border-l-0"
      }`}
    >
      <div className={`min-w-[16rem] h-full flex flex-col ${isOpen ? "" : "invisible"}`}>
        {/* User section */}
        <Link to="/dashboard/profile" className="flex items-center gap-3 p-4 border-b border-border hover:bg-muted/50 transition-colors cursor-pointer">
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name || ""} className="w-10 h-10 rounded-full object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">{userInitial}</div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{user?.name || "کاربر"}</p>
            <p className="text-[11px] text-muted-foreground truncate">{user?.email || ""}</p>
          </div>
        </Link>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto sidebar-scroll py-2 px-2">
          {NAV_GROUPS.map((group) => {
            const isExpanded = expandedGroups[group.id] !== false;
            const hasActive = group.items.some((item) => location.pathname === item.to);

            return (
              <div key={group.id} className="mb-1">
                <button
                  onClick={() => toggleGroup(group.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-lg transition-colors ${
                    hasActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                  }`}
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
                          className={`flex items-center gap-2.5 px-4 py-2 text-xs rounded-lg transition-all ${
                            isActive
                              ? "bg-primary/10 text-primary font-semibold"
                              : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                          }`}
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
