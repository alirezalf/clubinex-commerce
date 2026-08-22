import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Save, ArrowRight, Send, Eye, EyeOff } from "lucide-react";
import { SearchableSelect } from "@/modules/shared/ui/SearchableSelect";
import { ImageUpload, ImageItem } from "@/modules/shared/ui/ImageUpload";

export default function ProductFormPage() {
  const categories = useQuery(api.categories.listActive);
  const createProduct = useMutation(api.products.create);
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [price, setPrice] = useState(0);
  const [salePrice, setSalePrice] = useState<number | undefined>(undefined);
  const [stock, setStock] = useState(0);
  const [stockAlert, setStockAlert] = useState(5);
  const [categoryId, setCategoryId] = useState("");
  const [tags, setTags] = useState("");
  const [brand, setBrand] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [productImages, setProductImages] = useState<ImageItem[]>([]);
  const [features, setFeatures] = useState<Record<string, string>>({});

  const generateSlug = (n: string) => n.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();

  // Get features from the selected category
  const selectedCategory = categories?.find((c: any) => c._id === categoryId);
  const availableFeatures: { key: string; label: string }[] = selectedCategory?.features || [];

  const handleSubmit = async (publish: boolean) => {
    if (!name || !categoryId) { toast.error("نام محصول و دسته‌بندی الزامی است."); return; }
    try {
      await createProduct({
        name, slug: slug || generateSlug(name || nameEn), description: description || `${name} - ${nameEn}`,
        shortDescription: shortDescription || undefined,
        price, salePrice: salePrice || undefined,
        stock, stockAlert, categoryId: categoryId as any,
        tags: tags ? tags.split(",").map((t) => t.trim()) : [],
        brand: brand || undefined, isFeatured, isActive: publish,
        images: productImages.map((img) => img.url),
        features: Object.keys(features).length > 0 ? features : undefined,
      });
      toast.success(publish ? "محصول با موفقیت منتشر شد." : "محصول به عنوان پیش‌نویس ذخیره شد.");
      navigate("/dashboard/products");
    } catch (error: any) { toast.error(error.message || "خطا در ایجاد محصول."); }
  };

  const categoryOptions = categories?.map((c: any) => ({ value: c._id, label: c.name })) || [];

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link to="/dashboard" className="hover:text-primary">داشبورد</Link><span>/</span>
        <Link to="/dashboard/products" className="hover:text-primary">محصولات</Link><span>/</span>
        <span className="text-foreground font-medium">محصول جدید</span>
      </div>

      <h1 className="text-2xl font-bold tracking-tight">افزودن محصول جدید</h1>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-6 space-y-5">
        {/* Basic Info */}
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm text-muted-foreground mb-1 block">نام محصول (فارسی) *</label><input value={name} onChange={(e) => setName(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" placeholder="نام کامل محصول" /></div>
          <div><label className="text-sm text-muted-foreground mb-1 block">نام محصول (انگلیسی)</label><input value={nameEn} onChange={(e) => setNameEn(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" placeholder="Product English Name" dir="ltr" /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm text-muted-foreground mb-1 block">اسلاگ (URL اختیاری)</label><input value={slug} onChange={(e) => setSlug(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" placeholder="product-slug" dir="ltr" /></div>
          <div><label className="text-sm text-muted-foreground mb-1 block">توضیح کوتاه</label><input value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" placeholder="یک جمله کوتاه..." /></div>
        </div>
        <div><label className="text-sm text-muted-foreground mb-1 block">توضیحات کامل</label><textarea value={description} onChange={(e) => setDescription(e.target.value)} className="clay-input w-full p-3 text-sm outline-none min-h-[120px]" placeholder="توضیحات جامع محصول..." /></div>

        {/* Pricing & Stock */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div><label className="text-sm text-muted-foreground mb-1 block">قیمت (تومان) *</label><input type="number" value={price || ""} onChange={(e) => setPrice(Number(e.target.value))} className="clay-input w-full p-3 text-sm outline-none" /></div>
          <div><label className="text-sm text-muted-foreground mb-1 block">قیمت ویژه</label><input type="number" value={salePrice || ""} onChange={(e) => setSalePrice(Number(e.target.value) || undefined)} className="clay-input w-full p-3 text-sm outline-none" /></div>
          <div><label className="text-sm text-muted-foreground mb-1 block">موجودی انبار *</label><input type="number" value={stock || ""} onChange={(e) => setStock(Number(e.target.value))} className="clay-input w-full p-3 text-sm outline-none" /></div>
          <div><label className="text-sm text-muted-foreground mb-1 block">آستانه هشدار</label><input type="number" value={stockAlert || ""} onChange={(e) => setStockAlert(Number(e.target.value))} className="clay-input w-full p-3 text-sm outline-none" /></div>
        </div>

        {/* Category & Brand */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">دسته‌بندی *</label>
            <SearchableSelect options={categoryOptions} value={categoryId} onChange={setCategoryId} placeholder="انتخاب دسته‌بندی" searchPlaceholder="جستجو..." />
          </div>
          <div><label className="text-sm text-muted-foreground mb-1 block">برند / سازنده</label><input value={brand} onChange={(e) => setBrand(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" placeholder="نام برند (اختیاری)" /></div>
        </div>

        {/* Dynamic Features from Category */}
        {availableFeatures.length > 0 && (
          <div className="clay-surface p-4 space-y-3 rounded-2xl">
            <div className="flex items-center gap-2">
              <div className="h-1 w-1 rounded-full bg-primary" />
              <h3 className="text-sm font-semibold text-muted-foreground">ویژگی‌های «{selectedCategory?.name}»</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {availableFeatures.map((feat) => (
                <div key={feat.key}>
                  <label className="text-[11px] text-muted-foreground mb-0.5 block">{feat.label}</label>
                  <input
                    value={features[feat.key] || ""}
                    onChange={(e) => setFeatures({ ...features, [feat.key]: e.target.value })}
                    className="clay-input w-full px-3 py-2 text-xs outline-none"
                    placeholder={feat.label}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tags */}
        <div><label className="text-sm text-muted-foreground mb-1 block">برچسب‌ها (با کاما جدا کنید)</label><input value={tags} onChange={(e) => setTags(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" placeholder="برچسب۱, برچسب۲" /></div>

        {/* Images - Proper Upload */}
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">تصاویر محصول</label>
          <ImageUpload images={productImages} onChange={setProductImages} maxImages={10} maxSizeMB={5} />
        </div>

        {/* Featured */}
        <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="accent-primary" /><span className="text-sm font-medium">نمایش در بخش محصولات ویژه صفحه اصلی</span></label>

        {/* Actions - Save Draft vs Publish */}
        <div className="flex gap-3 pt-4 border-t">
          <button onClick={() => handleSubmit(false)} className="clay-button flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-muted text-foreground hover:bg-muted/80">
            <EyeOff className="h-4 w-4" /> ذخیره پیش‌نویس
          </button>
          <button onClick={() => handleSubmit(true)} className="clay-button flex items-center gap-2 px-5 py-2.5 text-sm font-semibold">
            <Send className="h-4 w-4" /> انتشار و فعال‌سازی
          </button>
          <Link to="/dashboard/products" className="clay-button flex items-center gap-2 px-5 py-2.5 text-sm bg-muted text-foreground"><ArrowRight className="h-4 w-4" /> بازگشت</Link>
        </div>
      </motion.div>
    </div>
  );
}
