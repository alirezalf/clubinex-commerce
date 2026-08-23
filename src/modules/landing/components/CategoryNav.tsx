import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

/** آیکون‌های پیش‌فرض برای دسته‌بندی‌ها */
const CATEGORY_ICONS: Record<string, string> = {
  mobile: "📱",
  laptop: "💻",
  clothes: "👕",
  home: "🏠",
  "phone-accessories": "🎧",
  "gaming-laptop": "🎮",
  electronics: "⚡",
  books: "📚",
  sports: "⚽",
  beauty: "💄",
  food: "🍕",
  cars: "🚗",
};

/**
 * نوار دسته‌بندی افقی زیر ناوبری
 * قابل اسکرول با فلش‌های چپ و راست
 */
export function CategoryNav() {
  const categories = useQuery(api.categories.listActive);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  /** بررسی امکان اسکرول */
  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 5);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 5);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [categories]);

  /** اسکرول با فلش‌ها */
  const scroll = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = dir === "right" ? -200 : 200;
    el.scrollBy({ left: amount, behavior: "smooth" });
  };

  if (!categories || categories.length === 0) return null;

  return (
    <div className="sticky top-[52px] z-40 bg-white/95 backdrop-blur-xl border-b border-gray-100 shadow-sm">
      <div className="mx-auto max-w-7xl relative">
        {/* فلش راست */}
        {canScrollRight && (
          <button
            onClick={() => scroll("right")}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 flex h-8 w-8 items-center justify-center bg-gradient-to-l from-white via-white to-transparent text-gray-500 hover:text-primary transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}

        {/* لیست دسته‌بندی‌ها */}
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="flex items-center gap-1 px-4 py-2 overflow-x-auto scrollbar-hide"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {/* همه محصولات */}
          <Link
            to="/products"
            className="shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-gray-600 hover:text-primary hover:bg-primary/5 transition-all"
          >
            <span className="text-base">🛒</span>
            همه محصولات
          </Link>

          {categories.map((cat: any) => (
            <Link
              key={cat._id}
              to={`/products?category=${cat.slug}`}
              className="shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-gray-600 hover:text-primary hover:bg-primary/5 transition-all group"
            >
              <span className="text-base group-hover:scale-110 transition-transform">
                {CATEGORY_ICONS[cat.slug] || "📂"}
              </span>
              {cat.name}
            </Link>
          ))}
        </div>

        {/* فلش چپ */}
        {canScrollLeft && (
          <button
            onClick={() => scroll("left")}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 flex h-8 w-8 items-center justify-center bg-gradient-to-r from-white via-white to-transparent text-gray-500 hover:text-primary transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
