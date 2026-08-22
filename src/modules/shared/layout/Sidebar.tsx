import { Link, useLocation } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  ClipboardList,
  Users,
  Settings,
  Tag,
  Truck,
  LifeBuoy,
  Bell,
  ChevronLeft,
  ChevronRight,
  Layers,
  BarChart3,
  FileText,
  Shield,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

const navItems = [
  { path: "/dashboard", label: "داشبورد", icon: LayoutDashboard },
  { path: "/dashboard/products", label: "محصولات", icon: Package },
  { path: "/dashboard/categories", label: "دسته‌بندی‌ها", icon: Layers },
  { path: "/dashboard/orders", label: "سفارشات", icon: ClipboardList },
  { path: "/dashboard/cart", label: "سبد خرید", icon: ShoppingCart },
  { path: "/dashboard/users", label: "کاربران", icon: Users },
  { path: "/dashboard/discounts", label: "تخفیف‌ها", icon: Tag },
  { path: "/dashboard/shipping", label: "ارسال کالا", icon: Truck },
  { path: "/dashboard/tickets", label: "پشتیبانی", icon: LifeBuoy },
  { path: "/dashboard/notifications", label: "اعلانات", icon: Bell },
  { path: "/dashboard/reports", label: "گزارش‌ها", icon: BarChart3 },
  { path: "/dashboard/roles", label: "نقش‌ها و دسترسی", icon: Shield },
  { path: "/dashboard/templates", label: "قالب ایمیل", icon: FileText },
  { path: "/dashboard/settings", label: "تنظیمات", icon: Settings },
];

export function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const location = useLocation();
  const { user } = useAuth();

  return (
    <aside
      className={cn(
        "clay-nav flex flex-col border-l transition-all duration-300 ease-in-out",
        isOpen ? "w-64" : "w-16"
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between border-b px-4">
        {isOpen && (
          <span className="text-base font-bold text-primary tracking-tight">Clubinex</span>
        )}
        <button
          onClick={onToggle}
          className="clay-icon flex h-8 w-8 items-center justify-center rounded-lg bg-muted hover:bg-accent transition-colors"
        >
          {isOpen ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* User Info */}
      {isOpen && user && (
        <div className="border-b px-4 py-3">
          <p className="text-sm font-medium truncate">{user.name || "کاربر"}</p>
          <p className="text-[11px] text-muted-foreground truncate">
            {user.email || user.role || "user"}
          </p>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {navItems.map((item) => {
          const isActive =
            location.pathname === item.path ||
            (item.path !== "/dashboard" && location.pathname.startsWith(item.path));

          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
              title={item.label}
            >
              <item.icon className="h-4.5 w-4.5 shrink-0" />
              {isOpen && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      {isOpen && (
        <div className="border-t px-4 py-3 text-[10px] text-muted-foreground text-center tracking-wide">
          Clubinex Commerce v1.0
        </div>
      )}
    </aside>
  );
}
