import { Link, useNavigate } from "react-router";
import { ShoppingCart, Search, Package, Menu, X, Info, Phone } from "lucide-react";
import { useAppName } from "@/hooks/use-app-name";
import { useState, useRef, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

/** ناوبری اصلی صفحه فروشگاه با جستجو */
export function Navbar() {
  const navigate = useNavigate();
  const appName = useAppName();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const products = useQuery(api.products.listActive);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // جستجوی بلادرنگ
  useEffect(() => {
    if (!searchQuery.trim() || !products) {
      setSuggestions([]);
      return;
    }
    const q = searchQuery.toLowerCase();
    const results = products
      .filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.tags?.some((t: string) => t.toLowerCase().includes(q))
      )
      .slice(0, 6);
    setSuggestions(results);
  }, [searchQuery, products]);

  // بستن پیشنهادات با کلیک بیرون
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSearch = (q: string) => {
    const query = q.trim();
    if (query) {
      navigate(`/products?search=${encodeURIComponent(query)}`);
      setShowSuggestions(false);
      setSearchQuery("");
      setMobileSearchOpen(false);
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm">
      <div className="mx-auto max-w-7xl flex items-center justify-between px-4 py-3 gap-4">
        {/* لوگو */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center bg-primary rounded-xl text-white text-sm font-bold">{appName.slice(0, 2).toUpperCase()}</div>
          <span className="text-lg font-extrabold tracking-tight text-gray-900 hidden sm:block">{appName.split(" ")[0]}</span>
        </Link>

        {/* جستجوی دسکتاپ */}
        <div className="flex-1 max-w-xl hidden md:block relative" ref={suggestionsRef}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch(searchQuery);
              }}
              onFocus={() => searchQuery.trim() && setShowSuggestions(true)}
              placeholder="جستجوی محصولات..."
              className="w-full h-10 rounded-xl bg-gray-100 border-0 pl-10 pr-10 text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => { setSearchQuery(""); setSuggestions([]); }}
                className="absolute left-10 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* پیشنهادات جستجو */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full mt-2 w-full bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden z-50">
              {suggestions.map((p) => (
                <button
                  key={p._id}
                  onClick={() => {
                    navigate(`/products/${p.slug || p._id}`);
                    setShowSuggestions(false);
                    setSearchQuery("");
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-right"
                >
                  {p.images?.[0] ? (
                    <img src={p.images[0]} alt={p.name} className="h-10 w-10 rounded-lg object-cover" />
                  ) : (
                    <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-xs">ندارد</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                    <p className="text-xs text-gray-500">{p.salePrice ? p.salePrice.toLocaleString("fa-IR") + " تومان" : p.price?.toLocaleString("fa-IR") + " تومان"}</p>
                  </div>
                </button>
              ))}
              <button
                onClick={() => handleSearch(searchQuery)}
                className="w-full px-4 py-3 text-sm text-primary font-medium hover:bg-primary/5 transition-colors border-t border-gray-100"
              >
                مشاهده همه نتایج «{searchQuery}»
              </button>
            </div>
          )}
        </div>

        {/* لینک‌ها و دکمه‌ها */}
        <div className="flex items-center gap-2">
          {/* دکمه جستجوی موبایل */}
          <button
            onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
            className="md:hidden p-2 rounded-xl hover:bg-gray-100 text-gray-600 transition-colors"
          >
            <Search className="h-5 w-5" />
          </button>

          {/* لینک‌های دسکتاپ */}
          <Link to="/products" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors hidden lg:block">فروشگاه</Link>
          <Link to="/about" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors hidden lg:block">درباره ما</Link>
          <Link to="/contact" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors hidden lg:block">تماس با ما</Link>
          <Link to="/track-order" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors hidden lg:block">پیگیری سفارش</Link>
          <Link to="/blog" className="text-sm font-medium text-gray-600 hover:text-primary transition-colors hidden lg:block">بلاگ</Link>

          {/* سبد خرید */}
          <Link to="/dashboard/cart" className="flex items-center gap-1.5 text-gray-600 hover:text-primary transition-colors p-2 rounded-xl hover:bg-gray-100 relative">
            <ShoppingCart className="h-5 w-5" />
          </Link>

          {/* دکمه منوی موبایل */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl hover:bg-gray-100 text-gray-600 transition-colors"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          {/* دکمه ورود */}
          <Link to="/auth" className="rounded-xl bg-primary text-white px-4 py-2 text-sm font-bold hover:bg-primary/90 transition-colors shadow-sm hidden sm:block">
            ورود
          </Link>
        </div>
      </div>

      {/* جستجوی موبایل */}
      {mobileSearchOpen && (
        <div className="md:hidden px-4 pb-3 border-t border-gray-100">
          <div className="relative mt-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch(searchQuery);
              }}
              placeholder="جستجوی محصولات..."
              autoFocus
              className="w-full h-10 rounded-xl bg-gray-100 border-0 pl-10 pr-10 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>
      )}

      {/* منوی موبایل */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-100 bg-white">
          <div className="px-4 py-3 space-y-1">
            <Link to="/products" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-sm font-medium text-gray-700">
              <ShoppingCart className="h-4 w-4 text-gray-400" /> فروشگاه
            </Link>
            <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-sm font-medium text-gray-700">
              <Info className="h-4 w-4 text-gray-400" /> درباره ما
            </Link>
            <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-sm font-medium text-gray-700">
              <Phone className="h-4 w-4 text-gray-400" /> تماس با ما
            </Link>
            <Link to="/track-order" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-sm font-medium text-gray-700">
              <Package className="h-4 w-4 text-gray-400" /> پیگیری سفارش
            </Link>
            <Link to="/blog" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-sm font-medium text-gray-700">
              <Info className="h-4 w-4 text-gray-400" /> بلاگ
            </Link>
            <div className="pt-2 border-t border-gray-100">
              <Link to="/auth" onClick={() => setMobileMenuOpen(false)} className="block w-full text-center rounded-xl bg-primary text-white px-4 py-2.5 text-sm font-bold hover:bg-primary/90 transition-colors">
                ورود / ثبت‌نام
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
