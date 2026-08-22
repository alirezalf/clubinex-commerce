import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Star, ShoppingCart, Eye } from "lucide-react";
import { Link } from "react-router";

function ProductCard({ product }: { product: any }) {
  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : 0;

  return (
    <Link to={`/products/${product.slug}`}>
      <motion.div
        whileHover={{ y: -4 }}
        className="clay-card overflow-hidden cursor-pointer group"
      >
        {/* Image */}
        <div className="relative aspect-square bg-muted/50 overflow-hidden">
          {product.images && product.images.length > 0 ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-4xl text-muted-foreground">
              📦
            </div>
          )}
          {hasDiscount && (
            <span className="absolute top-3 right-3 clay-badge bg-destructive text-white text-xs font-bold px-2 py-1">
              {discountPercent}%-
            </span>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          <h3 className="font-semibold text-sm mb-1 line-clamp-1">{product.name}</h3>
          <div className="flex items-center gap-1 mb-2">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs text-muted-foreground">{product.rating ?? 0}</span>
            <span className="text-xs text-muted-foreground">({product.reviewCount ?? 0})</span>
          </div>
          <div className="flex items-center gap-2">
            {hasDiscount ? (
              <>
                <span className="text-lg font-bold text-primary">
                  {product.salePrice.toLocaleString("fa-IR")} ت
                </span>
                <span className="text-xs text-muted-foreground line-through">
                  {product.price.toLocaleString("fa-IR")} ت
                </span>
              </>
            ) : (
              <span className="text-lg font-bold text-primary">
                {product.price.toLocaleString("fa-IR")} ت
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
            <Eye className="h-3 w-3" /> {product.views} بازدید
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

export function FeaturedProducts() {
  const featured = useQuery(api.products.getFeatured, { limit: 8 });

  if (!featured || featured.length === 0) return null;

  return (
    <section className="py-16 px-4">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold mb-1">محصولات ویژه</h2>
            <p className="text-muted-foreground text-sm">محصولات منتخب و پرطرفدار</p>
          </div>
          <Link
            to="/products"
            className="text-sm text-primary font-medium hover:underline"
          >
            مشاهده همه →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {featured.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
