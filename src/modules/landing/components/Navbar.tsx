import { Link, useNavigate } from "react-router";
import { ShoppingCart } from "lucide-react";
import { useAppName } from "@/hooks/use-app-name";

/** ناوبری اصلی صفحه فروشگاه با جستجو */
export function Navbar() {
  const navigate = useNavigate();
  const appName = useAppName();

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm">
      <div className="mx-auto max-w-7xl flex items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center bg-primary rounded-xl text-white text-sm font-bold">{appName.slice(0, 2).toUpperCase()}</div>
          <span className="text-lg font-extrabold tracking-tight text-gray-900 hidden sm:block">{appName.split(" ")[0]}</span>
        </Link>

        <div className="flex-1 max-w-xl mx-6 hidden md:block">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const q = (e.target as any).search.value;
              if (q.trim()) navigate(`/products?search=${encodeURIComponent(q)}`);
            }}
            className="relative"
          >
            <input name="search" type="text" placeholder="جستجوی محصولات..." className="w-full h-10 rounded-xl bg-gray-100 border-0 pl-4 pr-10 text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all" />
            <button type="submit" className="absolute left-3 top-1/2 -translate-y-1/2">
              <svg className="h-4 w-4 text-gray-400 hover:text-primary transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </form>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/products" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors hidden sm:block">فروشگاه</Link>
          <Link to="/blog" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors hidden sm:block">بلاگ</Link>
          <Link to="/compare" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors hidden sm:block">مقایسه</Link>
          <Link to="/dashboard/cart" className="flex items-center gap-1.5 text-gray-600 hover:text-primary transition-colors p-2 rounded-xl hover:bg-gray-100">
            <ShoppingCart className="h-5 w-5" />
          </Link>
          <Link to="/auth" className="rounded-xl bg-primary text-white px-5 py-2.5 text-sm font-bold hover:bg-primary/90 transition-colors shadow-sm">
            ورود / ثبت‌نام
          </Link>
        </div>
      </div>
    </nav>
  );
}
