import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Layers } from "lucide-react";

const categoryIcons = ["📱", "💻", "👕", "📚", "🏠", "🎮", "⌚", "📷"];

export function CategoryShowcase() {
  const categories = useQuery(api.categories.listActive);

  if (!categories || categories.length === 0) {
    return (
      <section className="py-16 px-4">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-bold text-center mb-8">دسته‌بندی‌های ما</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="clay-card p-6 animate-pulse h-28" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  const displayCategories = categories.slice(0, 8);

  return (
    <section className="py-16 px-4 bg-muted/30">
      <div className="mx-auto max-w-6xl">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold mb-2">دسته‌بندی‌های ما</h2>
          <p className="text-muted-foreground">محصولات ما در دسته‌بندی‌های متنوع</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {displayCategories.map((cat, i) => (
            <motion.div
              key={cat._id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="clay-card p-6 text-center hover:scale-[1.02] transition-transform cursor-pointer">
                <div className="clay-icon mx-auto flex h-14 w-14 items-center justify-center bg-primary/10 text-2xl mb-3">
                  {categoryIcons[i % categoryIcons.length]}
                </div>
                <h3 className="font-semibold text-sm">{cat.name}</h3>
              </div>
            </motion.div>
          ))}
        </div>
        {categories.length === 0 && (
          <div className="text-center mt-8">
            <p className="text-muted-foreground text-sm">هنوز دسته‌بندی‌ای اضافه نشده</p>
          </div>
        )}
      </div>
    </section>
  );
}
