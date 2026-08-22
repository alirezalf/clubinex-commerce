import { useAuth } from "@/hooks/use-auth";
import { useNavigate, Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Menu, Bell, Search, LogOut, ShoppingCart, Store } from "lucide-react";
import { useState } from "react";

interface TopbarProps {
  onToggleSidebar: () => void;
}

export function Topbar({ onToggleSidebar }: TopbarProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const unreadCount = useQuery(api.notifications.getUnreadCount);
  const cartTotal = useQuery(api.cart.getCartTotal);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/dashboard/products?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="clay-nav flex h-16 items-center justify-between border-b px-4">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="clay-icon flex h-9 w-9 items-center justify-center rounded-lg bg-muted hover:bg-accent transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>

        <form onSubmit={handleSearch} className="hidden md:flex items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجوی محصولات..."
              className="clay-input h-9 w-64 pl-9 pr-3 text-sm outline-none"
            />
          </div>
        </form>
      </div>

      <div className="flex items-center gap-2">
        <Link
          to="/"
          className="clay-icon flex h-9 w-9 items-center justify-center rounded-lg bg-muted hover:bg-accent transition-colors"
          title="فروشگاه"
        >
          <Store className="h-5 w-5" />
        </Link>

        <Link
          to="/dashboard/cart"
          className="clay-icon relative flex h-9 w-9 items-center justify-center rounded-lg bg-muted hover:bg-accent transition-colors"
          title="سبد خرید"
        >
          <ShoppingCart className="h-5 w-5" />
          {cartTotal && cartTotal.count > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-white">
              {cartTotal.count}
            </span>
          )}
        </Link>

        <Link
          to="/dashboard/notifications"
          className="clay-icon relative flex h-9 w-9 items-center justify-center rounded-lg bg-muted hover:bg-accent transition-colors"
          title="اعلانات"
        >
          <Bell className="h-5 w-5" />
          {unreadCount !== undefined && unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </Link>

        <button
          onClick={handleSignOut}
          className="clay-icon flex h-9 w-9 items-center justify-center rounded-lg bg-muted hover:bg-accent transition-colors"
          title="خروج"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}
