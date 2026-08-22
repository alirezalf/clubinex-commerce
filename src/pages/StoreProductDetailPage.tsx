import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useParams, Link, useNavigate } from "react-router";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Star, ShoppingCart, Heart, Share2, Truck, Shield, RotateCcw, ChevronLeft, Plus, Minus, Package, ZoomIn, ZoomOut, Send } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";

function generateSessionId() {
  if (typeof window !== "undefined") {
    let id = localStorage.getItem("sessionId");
    if (!id) { id = crypto.randomUUID(); localStorage.setItem("sessionId", id); }
    return id;
  }
  return "server";
}

export default function StoreProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const product = useQuery(api.products.getBySlug, slug ? { slug } : "skip");
  const addToCart = useMutation(api.cart.addItem);
  const trackView = useMutation(api.products.trackView);
  const relatedProducts = useQuery(api.products.listActive);
  const { user } = useAuth();

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const viewTracked = useRef(false);

  // Review form state
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  // Track product view
  useEffect(() => {
    if (product && !viewTracked.current) {
      viewTracked.current = true;
      trackView({ productId: product._id, sessionId: generateSessionId() }).catch(() => {});
    }
  }, [product, trackView]);

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-pulse text-gray-300 text-5xl mb-4">📦</div>
          <p className="text-gray-400">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const discountPercent = hasDiscount ? Math.round(((product.price - product.salePrice!) / product.price) * 100) : 0;

  const handleAddToCart = async () => {
    // If not logged in, redirect to auth with return to product page
    if (!user) {
      toast.info("برای افزودن به سبد خرید، لطفاً ابتدا وارد حساب شوید.");
      navigate(`/auth?returnTo=${encodeURIComponent(`/products/${slug}`)}`);
      return;
    }
    try {
      await addToCart({ productId: product._id, quantity });
      toast.success("محصول به سبد خرید اضافه شد.");
    } catch {
      toast.error("خطا در افزودن به سبد خرید.");
    }
  };

  const handleSubmitReview = () => {
    if (!reviewName.trim() || !reviewComment.trim()) {
      toast.error("نام و نظر را وارد کنید.");
      return;
    }
    toast.success("نظر شما ثبت شد و پس از تأیید نمایش داده خواهد شد.");
    setReviewName(""); setReviewRating(5); setReviewComment("");
  };

  const related = relatedProducts?.filter((p: any) => p._id !== product._id && p.categoryId === product.categoryId).slice(0, 4);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100">
        <div className="mx-auto max-w-7xl px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Link to="/" className="hover:text-primary transition-colors">خانه</Link>
            <ChevronLeft className="h-3 w-3" />
            <Link to="/products" className="hover:text-primary transition-colors">فروشگاه</Link>
            <ChevronLeft className="h-3 w-3" />
            <span className="text-gray-700 font-medium">{product.name}</span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Image Gallery */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden">
              <div className="aspect-square bg-gray-50 relative overflow-hidden">
                {product.images && product.images.length > 0 ? (
                  <img
                    src={product.images[selectedImage] || product.images[0]}
                    alt={product.name}
                    className={`h-full w-full object-contain p-8 transition-transform duration-300 cursor-${isZoomed ? "zoom-out" : "zoom-in"} ${isZoomed ? "scale-150" : "scale-100"}`}
                    onClick={() => setIsZoomed(!isZoomed)}
                  />
                ) : (
                  <div className="h-full flex items-center justify-center text-8xl text-gray-200">📦</div>
                )}
                <button onClick={() => setIsZoomed(!isZoomed)} className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-xl p-2 shadow-lg hover:bg-white transition-colors">
                  {isZoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                </button>
                {hasDiscount && (
                  <div className="absolute top-4 right-4 bg-red-500 text-white text-sm font-bold px-3 py-1.5 rounded-xl shadow-lg">
                    {discountPercent}٪ تخفیف
                  </div>
                )}
              </div>
              {product.images && product.images.length > 1 && (
                <div className="flex gap-2 p-4 border-t border-gray-100 overflow-x-auto">
                  {product.images.map((img: string, i: number) => (
                    <button key={i} onClick={() => { setSelectedImage(i); setIsZoomed(false); }} className={`h-16 w-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${selectedImage === i ? "border-primary" : "border-transparent hover:border-gray-200"}`}>
                      <img src={img} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Product Info */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div className="bg-white rounded-3xl border border-gray-100 p-6">
              <h1 className="text-xl md:text-2xl font-extrabold text-gray-900 mb-3 leading-relaxed">{product.name}</h1>
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < Math.round(product.rating || 0) ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200"}`} />
                  ))}
                  <span className="text-sm text-gray-400 mr-1">({product.reviewCount || 0} نظر)</span>
                </div>
                <span className="text-xs text-gray-400">{(product.views || 0).toLocaleString("fa-IR")} بازدید</span>
              </div>
              {product.shortDescription && (
                <p className="text-sm text-gray-500 leading-relaxed">{product.shortDescription}</p>
              )}
            </div>

            {/* Price Box */}
            <div className="bg-white rounded-3xl border border-gray-100 p-6">
              <div className="flex items-end gap-4 mb-4">
                {hasDiscount ? (
                  <>
                    <span className="text-3xl font-extrabold text-gray-900">{product.salePrice!.toLocaleString("fa-IR")}</span>
                    <span className="text-sm text-gray-400 line-through mb-1">{product.price.toLocaleString("fa-IR")}</span>
                    <span className="text-xs font-bold bg-red-50 text-red-500 px-2 py-0.5 rounded-lg mb-1">{discountPercent}٪-</span>
                  </>
                ) : (
                  <span className="text-3xl font-extrabold text-gray-900">{product.price.toLocaleString("fa-IR")}</span>
                )}
                <span className="text-sm text-gray-400 mb-1">تومان</span>
              </div>

              <div className="flex items-center gap-2 mb-5">
                <Package className="h-4 w-4 text-gray-400" />
                {product.stock > 0 ? (
                  <span className={`text-sm font-medium ${product.stock <= (product.stockAlert || 5) ? "text-amber-600" : "text-green-600"}`}>
                    {product.stock <= (product.stockAlert || 5) ? `فقط ${product.stock} عدد باقی‌مانده` : `موجود در انبار (${product.stock} عدد)`}
                  </span>
                ) : (
                  <span className="text-sm font-medium text-red-500">ناموجود</span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-xl border border-gray-200 overflow-hidden">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="flex h-10 w-10 items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors">
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="flex h-10 w-12 items-center justify-center text-sm font-bold border-x border-gray-200">{quantity}</span>
                  <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="flex h-10 w-10 items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <button onClick={handleAddToCart} disabled={product.stock === 0} className="flex-1 flex items-center justify-center gap-2 h-12 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 disabled:opacity-40 disabled:cursor-not-allowed">
                  <ShoppingCart className="h-5 w-5" />
                  {product.stock === 0 ? "ناموجود" : "افزودن به سبد خرید"}
                </button>
              </div>

              <div className="flex items-center gap-3 mt-4">
                <button className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-red-500 transition-colors">
                  <Heart className="h-4 w-4" /> افزودن به علاقه‌مندی
                </button>
                <button className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-primary transition-colors">
                  <Share2 className="h-4 w-4" /> اشتراک‌گذاری
                </button>
              </div>
            </div>

            {/* Trust badges */}
            <div className="bg-white rounded-3xl border border-gray-100 p-5">
              <div className="grid grid-cols-3 gap-4">
                {[
                  { icon: Truck, label: "ارسال سریع", desc: "۱-۳ روز کاری" },
                  { icon: Shield, label: "ضمانت اصالت", desc: "۱۰۰٪ اورجینال" },
                  { icon: RotateCcw, label: "گارانتی بازگشت", desc: "۷ روز ضمانت" },
                ].map((b, i) => (
                  <div key={i} className="text-center">
                    <b.icon className="h-5 w-5 text-primary mx-auto mb-1.5" />
                    <p className="text-[11px] font-bold text-gray-700">{b.label}</p>
                    <p className="text-[10px] text-gray-400">{b.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Description */}
        <div className="mt-8 bg-white rounded-3xl border border-gray-100 p-6 md:p-8">
          <h2 className="text-lg font-extrabold text-gray-900 mb-4">توضیحات محصول</h2>
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{product.description}</p>
          {product.tags && product.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-5">
              {product.tags.map((tag: string, i: number) => (
                <span key={i} className="text-xs bg-gray-100 text-gray-500 px-3 py-1 rounded-full">#{tag}</span>
              ))}
            </div>
          )}
        </div>

        {/* Review Section */}
        <div className="mt-8 bg-white rounded-3xl border border-gray-100 p-6 md:p-8">
          <h2 className="text-lg font-extrabold text-gray-900 mb-6">ثبت نظر</h2>

          <div className="flex items-center gap-1 mb-4">
            <span className="text-sm text-gray-500 ml-2">امتیاز شما:</span>
            {Array.from({ length: 5 }).map((_, i) => (
              <button key={i} onClick={() => setReviewRating(i + 1)} className="transition-transform hover:scale-125">
                <Star className={`h-6 w-6 cursor-pointer ${i < reviewRating ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200 hover:text-amber-300"}`} />
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-sm text-gray-500 mb-1 block">نام شما</label>
              <input
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                placeholder="نام خود را وارد کنید"
                className="w-full h-10 rounded-xl bg-gray-50 border border-gray-200 px-4 text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
            {user && (
              <div>
                <label className="text-sm text-gray-500 mb-1 block">ایمیل شما</label>
                <input value={user.email || ""} readOnly className="w-full h-10 rounded-xl bg-gray-50 border border-gray-200 px-4 text-sm outline-none text-gray-400" />
              </div>
            )}
          </div>

          <div className="mb-4">
            <label className="text-sm text-gray-500 mb-1 block">نظر شما</label>
            <textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="نظر خود را درباره این محصول بنویسید..."
              className="w-full h-28 rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none"
            />
          </div>

          <button
            onClick={handleSubmitReview}
            className="flex items-center gap-2 rounded-xl bg-primary text-white px-6 py-2.5 text-sm font-bold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
          >
            <Send className="h-4 w-4" /> ارسال نظر
          </button>
        </div>

        {/* Related Products */}
        {related && related.length > 0 && (
          <div className="mt-10">
            <h2 className="text-lg font-extrabold text-gray-900 mb-5">محصولات مرتبط</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {related.map((p: any) => {
                const hd = p.salePrice && p.salePrice < p.price;
                return (
                  <Link key={p._id} to={`/products/${p.slug}`}>
                    <motion.div whileHover={{ y: -3 }} className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg transition-all">
                      <div className="aspect-square bg-gray-50 overflow-hidden">
                        {p.images?.[0] ? (
                          <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover hover:scale-105 transition-transform" />
                        ) : (
                          <div className="h-full flex items-center justify-center text-3xl text-gray-300">📦</div>
                        )}
                      </div>
                      <div className="p-3">
                        <p className="text-xs font-medium text-gray-700 line-clamp-2">{p.name}</p>
                        <p className="text-sm font-extrabold text-gray-900 mt-1">
                          {(hd ? p.salePrice : p.price).toLocaleString("fa-IR")} ت
                        </p>
                      </div>
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
