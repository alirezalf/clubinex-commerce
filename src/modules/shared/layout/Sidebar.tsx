import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Package, ShoppingCart, ClipboardList, Users, Settings, Tag, Truck, LifeBuoy, Bell,
  ChevronLeft, ChevronRight, Layers, BarChart3, FileText, Shield, Calendar, MessageSquare, User, Tags, Search,
} from "lucide-react";
import { useState } from "react";

interface SidebarProps { isOpen: boolean; onToggle: () => void; }

const navItems = [
  { path: "/dashboard", label: "داشبورد", icon: LayoutDashboard },
  { path: "/dashboard/products", label: "محصولات", icon: Package },
  { path: "/dashboard/categories", label: "دسته‌بندی‌ها", icon: Layers },
  { path: "/dashboard/features", label: "ویژگی محصولات", icon: Settings },
  { path: "/dashboard/brands", label: "برندها", icon: Tags },
  { path: "/dashboard/orders", label: "سفارشات", icon: ClipboardList },
  { path: "/dashboard/cart", label: "سبد خرید", icon: ShoppingCart },
  { path: "/dashboard/bookings", label: "نوبت‌دهی", icon: Calendar },
  { path: "/dashboard/users", label: "کاربران", icon: Users },
  { path: "/dashboard/profile", label: "پروفایل من", icon: User },
  { path: "/dashboard/discounts", label: "تخفیف‌ها", icon: Tag },
  { path: "/dashboard/shipping", label: "ارسال کالا", icon: Truck },
  { path: "/dashboard/tickets", label: "پشتیبانی", icon: LifeBuoy },
  { path: "/dashboard/chat", label: "چت و پیام", icon: MessageSquare },
  { path: "/dashboard/notifications", label: "اعلانات", icon: Bell },
  { path: "/dashboard/reports", label: "گزارش‌ها", icon: BarChart3 },
  { path: "/dashboard/roles", label: "نقش‌ها", icon: Shield },
  { path: "/dashboard/templates", label: "قالب ایمیل", icon: FileText },
  { path: "/dashboard/settings", label: "تنظیمات", icon: Settings },
];

export function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredItems = searchQuery.trim()
    ? navItems.filter((item) =>
        item.label.includes(searchQuery.trim()) ||
        item.path.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : navItems;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/dashboard/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <aside className={cn("clay-nav flex flex-col border-l transition-all duration-300 ease-in-out", isOpen ? "w-64" : "w-16")}>
      {/* Brand */}
      <div className="flex h-14 items-center justify-between border-b px-4">
        {isOpen && <span className="text-base font-bold text-primary tracking-tight">Clubinex</span>}
        <button onClick={onToggle} className="clay-icon flex h-7 w-7 items-center justify-center rounded-lg bg-muted hover:bg-accent transition-colors">
          {isOpen ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* User Profile */}
      {isOpen && user && (
        <button
          onClick={() => navigate("/dashboard/profile")}
          className="border-b px-4 py-3 hover:bg-muted/50 transition-colors text-right w-full"
        >
          <div className="flex items-center gap-3">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name || ""} className="h-9 w-9 rounded-full object-cover border-2 border-primary/20" />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold border-2 border-primary/20">
                {user.name?.[0] || "?"}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate">{user.name || "کاربر"}</p>
              <p className="text-[10px] text-muted-foreground truncate">{user.email || user.role || "user"}</p>
            </div>
          </div>
        </button>
      )}

      {/* Search */}
      {isOpen && (
        <div className="px-3 py-2 border-b">
          <form onSubmit={handleSearch}>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجو در منو..."
                className="clay-input h-8 w-full pl-7 pr-3 text-xs outline-none"
              />
            </div>
          </form>
        </div>
      )}

      {/* Navigation — hidden scrollbar */}
      <nav className="flex-1 overflow-y-auto py-2 px-1.5 space-y-0.5 sidebar-scroll">
        {filteredItems.map((item) => {
          const isActive = location.pathname === item.path || (item.path !== "/dashboard" && location.pathname.startsWith(item.path));
          return (
            <Link key={item.path} to={item.path} title={item.label}
              className={cn("flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium transition-all duration-200",
                isActive ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
              <item.icon className="h-4 w-4 shrink-0" />
              {isOpen && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {isOpen && <div className="border-t px-4 py-2 text-[10px] text-muted-foreground text-center tracking-wide">Clubinex Commerce v1.0</div>}
    </aside>
  );
}
