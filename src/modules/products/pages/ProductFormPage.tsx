import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Save, ArrowRight } from "lucide-react";
import { Link } from "react-router";

export default function ProductFormPage() {
  const categories = useQuery(api.categories.listActive);
  const createProduct = useMutation(api.products.create);
  const navigate = useNavigate();

  const [name, setName] = useState("");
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
  const [images, setImages] = useState("");

  const generateSlug = (n: string) => n.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();

  const handleSubmit = async () => {
    if (!name || !categoryId) { toast.error("نام محصول و دسته‌بندی الزامی است."); return; }
    try {
      await createProduct({
        name, slug: slug || generateSlug(name), description,
        shortDescription: shortDescription || undefined,
        price, salePrice: salePrice || undefined,
        stock, stockAlert, categoryId: categoryId as any,
        tags: tags ? tags.split(",").map((t) => t.trim()) : [],
        brand: brand || undefined, isFeatured, isActive: true,
        images: images ? images.split(",").map((u) => u.trim()).filter(Boolean) : [],
      });
      toast.success("محصول جدید با موفقیت ایجاد شد.");
      navigate("/dashboard/products");
    } catch (error: any) { toast.error(error.message || "خطا در ایجاد محصول."); }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link to="/dashboard" className="hover:text-primary">داشبورد</Link><span>/</span>
        <Link to="/dashboard/products" className="hover:text-primary">محصولات</Link><span>/</span>
        <span className="text-foreground font-medium">محصول جدید</span>
      </div>

      <h1 className="text-2xl font-bold tracking-tight">افزودن محصول جدید</h1>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm text-muted-foreground mb-1 block">نام محصول *</label><input value={name} onChange={(e) => setName(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" placeholder="نام کامل محصول" /></div>
          <div><label className="text-sm text-muted-foreground mb-1 block">اسلاگ (URL اختیاری)</label><input value={slug} onChange={(e) => setSlug(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" placeholder="product-slug" /></div>
        </div>
        <div><label className="text-sm text-muted-foreground mb-1 block">توضیح کوتاه</label><input value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" placeholder="یک جمله کوتاه درباره محصول..." /></div>
        <div><label className="text-sm text-muted-foreground mb-1 block">توضیحات کامل</label><textarea value={description} onChange={(e) => setDescription(e.target.value)} className="clay-input w-full p-3 text-sm outline-none min-h-[120px]" placeholder="توضیحات جامع محصول برای صفحه جزئیات..." /></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div><label className="text-sm text-muted-foreground mb-1 block">قیمت (تومان) *</label><input type="number" value={price || ""} onChange={(e) => setPrice(Number(e.target.value))} className="clay-input w-full p-3 text-sm outline-none" /></div>
          <div><label className="text-sm text-muted-foreground mb-1 block">قیمت ویژه</label><input type="number" value={salePrice || ""} onChange={(e) => setSalePrice(Number(e.target.value) || undefined)} className="clay-input w-full p-3 text-sm outline-none" /></div>
          <div><label className="text-sm text-muted-foreground mb-1 block">موجودی انبار *</label><input type="number" value={stock || ""} onChange={(e) => setStock(Number(e.target.value))} className="clay-input w-full p-3 text-sm outline-none" /></div>
          <div><label className="text-sm text-muted-foreground mb-1 block">آستانه هشدار موجودی</label><input type="number" value={stockAlert || ""} onChange={(e) => setStockAlert(Number(e.target.value))} className="clay-input w-full p-3 text-sm outline-none" /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm text-muted-foreground mb-1 block">دسته‌بندی *</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="clay-input w-full p-3 text-sm outline-none">
              <option value="">انتخاب دسته‌بندی</option>
              {categories?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div><label className="text-sm text-muted-foreground mb-1 block">برند / سازنده</label><input value={brand} onChange={(e) => setBrand(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" placeholder="نام برند (اختیاری)" /></div>
        </div>
        <div><label className="text-sm text-muted-foreground mb-1 block">برچسب‌ها (با کاما جدا کنید)</label><input value={tags} onChange={(e) => setTags(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" placeholder="برچسب۱, برچسب۲, برچسب۳" /></div>
        <div><label className="text-sm text-muted-foreground mb-1 block">لینک تصاویر (با کاما جدا کنید)</label><input value={images} onChange={(e) => setImages(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" placeholder="https://example.com/img1.jpg, https://example.com/img2.jpg" /></div>
        <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="accent-primary" /><span className="text-sm font-medium">نمایش در بخش محصولات ویژه صفحه اصلی</span></label>
        <div className="flex gap-3 pt-4">
          <button onClick={handleSubmit} className="clay-button flex items-center gap-2 px-6 py-3 text-sm font-semibold"><Save className="h-4 w-4" /> ذخیره و انتشار</button>
          <Link to="/dashboard/products" className="clay-button flex items-center gap-2 px-6 py-3 text-sm bg-muted text-foreground"><ArrowRight className="h-4 w-4" /> بازگشت</Link>
        </div>
      </motion.div>
    </div>
  );
}
