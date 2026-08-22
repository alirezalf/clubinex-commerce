import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useParams, Link } from "react-router";
import { motion } from "framer-motion";
import { Star, ShoppingCart, ArrowRight, Eye, Package, Minus, Plus } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export default function StoreProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = useQuery(api.products.getBySlug, slug ? { slug } : "skip");
  const category = useQuery(api.categories.getById, product ? { categoryId: product.categoryId } : "skip");
  const { isAuthenticated } = useAuth();
  const addToCart = useMutation(api.cart.addItem);
  const trackView = useMutation(api.products.trackView);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    if (product) {
      const sessionId = localStorage.getItem("sessionId") || Math.random().toString(36).slice(2);
      localStorage.setItem("sessionId", sessionId);
      trackView({ productId: product._id, sessionId }).catch(() => {});
    }
  }, [product?._id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) { toast.info("لطفاً ابتدا وارد شوید"); return; }
    if (!product) return;
    try {
      await addToCart({ productId: product._id, quantity });
      toast.success("به سبد خرید اضافه شد");
    } catch { toast.error("خطا"); }
  };

  if (!product) return <div className="min-h-screen flex items-center justify-center"><p className="text-muted-foreground">در حال بارگذاری...</p></div>;

  const hasDiscount = product.salePrice && product.salePrice < product.price;

  return (
    <div className="min-h-screen bg-background">
      <nav className="clay-nav sticky top-0 z-50 px-4 py-3">
        <div className="mx-auto max-w-6xl flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="clay-icon flex h-9 w-9 items-center justify-center bg-primary text-white text-sm font-bold">CC</div>
            <span className="text-lg font-bold hidden sm:block">Clay Commerce</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/products" className="text-sm font-medium text-muted-foreground hover:text-primary">محصولات</Link>
            <Link to="/auth" className="clay-button px-4 py-2 text-sm font-semibold">ورود</Link>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-4xl py-8 px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="clay-card p-4">
            <div className="aspect-square rounded-xl overflow-hidden bg-muted/50 mb-4">
              {product.images[selectedImage] ? (
                <img src={product.images[selectedImage]} alt={product.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-6xl text-muted-foreground">📦</div>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {product.images.map((img, i) => (
                  <button key={i} onClick={() => setSelectedImage(i)} className={`clay-icon h-16 w-16 shrink-0 rounded-lg overflow-hidden border-2 ${selectedImage === i ? "border-primary" : "border-transparent"}`}>
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
            <div className="clay-card p-6">
              {category && <span className="clay-badge text-xs px-2 py-1 bg-primary/10 text-primary mb-2 inline-block">{category.name}</span>}
              <h1 className="text-2xl font-bold mb-2">{product.name}</h1>
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < (product.rating ?? 0) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground flex items-center gap-1"><Eye className="h-3 w-3" /> {product.views}</span>
              </div>
              <p className="text-muted-foreground mb-4">{product.shortDescription || product.description}</p>
              <div className="clay-surface p-4 mb-4">
                {hasDiscount ? (
                  <div className="flex items-center gap-3">
                    <span className="text-3xl font-bold text-primary">{product.salePrice!.toLocaleString("fa-IR")} ت</span>
                    <span className="text-lg text-muted-foreground line-through">{product.price.toLocaleString("fa-IR")} ت</span>
                  </div>
                ) : (
                  <span className="text-3xl font-bold text-primary">{product.price.toLocaleString("fa-IR")} ت</span>
                )}
              </div>
              <div className="flex items-center gap-2 mb-4">
                <Package className="h-4 w-4" />
                <span className={`text-sm ${product.stock > 0 ? "text-green-600" : "text-red-500"}`}>
                  {product.stock > 0 ? `${product.stock} موجود` : "ناموجود"}
                </span>
              </div>
              {product.stock > 0 && (
                <div className="flex items-center gap-4">
                  <div className="clay-surface flex items-center gap-2 px-3 py-2">
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="clay-icon flex h-8 w-8 items-center justify-center bg-muted"><Minus className="h-4 w-4" /></button>
                    <span className="w-8 text-center font-semibold">{quantity}</span>
                    <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="clay-icon flex h-8 w-8 items-center justify-center bg-muted"><Plus className="h-4 w-4" /></button>
                  </div>
                  <button onClick={handleAddToCart} className="clay-button flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold">
                    <ShoppingCart className="h-4 w-4" /> افزودن به سبد
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
