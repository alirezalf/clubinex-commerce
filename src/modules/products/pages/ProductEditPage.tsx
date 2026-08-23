import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router";
import { toast } from "sonner";
import { Save, ArrowRight, Loader2 } from "lucide-react";
import { SearchableSelect } from "@/modules/shared/ui/SearchableSelect";
import { ImageUpload, type ImageItem } from "@/modules/shared/ui/ImageUpload";

export default function ProductEditPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = useQuery(api.products.getBySlug, slug ? { slug } : "skip");
  const categories = useQuery(api.categories.listActive);
  const updateProduct = useMutation(api.products.update);
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [newSlug, setNewSlug] = useState("");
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
  const [isActive, setIsActive] = useState(true);
  const [productImages, setProductImages] = useState<ImageItem[]>([]);
  const [features, setFeatures] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  // فرم را با داده محصول پر کن / Sync form with product data
  useEffect(() => {
    if (product) {
      setName(product.name || "");
      setNewSlug(product.slug || "");
      setDescription(product.description || "");
      setShortDescription(product.shortDescription || "");
      setPrice(product.price || 0);
      setSalePrice(product.salePrice);
      setStock(product.stock || 0);
      setStockAlert(product.stockAlert || 5);
      setCategoryId(product.categoryId || "");
      setTags((product.tags || []).join(", "));
      setBrand(product.brand || "");
      setIsFeatured(product.isFeatured || false);
      setIsActive(product.isActive !== false);
      setProductImages(
        (product.images || []).map((url) => ({
          url,
          alt: product.name || "",
          caption: "",
        }))
      );
      setFeatures(
        product.features
          ? Object.fromEntries(
              Object.entries(product.features as Record<string, string>).map(
                ([k, v]) => [k, String(v)]
              )
            )
          : {}
      );
    }
  }, [product]);

  // دسته‌بندی انتخاب‌شده و ویژگی‌های آن
  const selectedCategory = categories?.find(
    (c: any) => c._id === categoryId
  );
  const availableFeatures: { key: string; label: string }[] =
    selectedCategory?.features || [];
  const categoryOptions =
    categories?.map((c: any) => ({ value: c._id, label: c.name })) || [];

  // ارسال فرم / Submit form
  const handleSubmit = async () => {
    if (!name || !categoryId || !product) {
      toast.error("نام محصول و دسته‌بندی الزامی است.");
      return;
    }
    setIsLoading(true);
    try {
      await updateProduct({
        productId: product._id,
        name,
        slug: newSlug || product.slug,
        description,
        shortDescription: shortDescription || undefined,
        price,
        salePrice: salePrice && salePrice > 0 ? salePrice : undefined,
        stock,
        stockAlert,
        categoryId: categoryId as any,
        tags: tags
          ? tags.split(",").map((t) => t.trim()).filter(Boolean)
          : [],
        brand: brand || undefined,
        isFeatured,
        isActive,
        images: productImages.map((img) => img.url),
        features:
          Object.keys(features).length > 0 ? features : undefined,
      });
      toast.success("محصول با موفقیت ویرایش شد.");
      navigate("/dashboard/products");
    } catch (error: any) {
      toast.error(error.message || "خطا در ویرایش محصول.");
    } finally {
      setIsLoading(false);
    }
  };

  // حالت بارگذاری
  if (!product) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
          <p className="text-sm text-muted-foreground">
            در حال بارگذاری محصول...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* مسیر ناوبری */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link to="/dashboard" className="hover:text-primary">
          داشبورد
        </Link>
        <span>/</span>
        <Link to="/dashboard/products" className="hover:text-primary">
          محصولات
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">ویرایش محصول</span>
      </div>

      <h1 className="text-2xl font-bold tracking-tight">
        ویرایش محصول: {product.name}
      </h1>

      <div className="clay-card p-6 space-y-5">
        {/* اطلاعات پایه */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">
              نام محصول (فارسی) *
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="clay-input w-full p-3 text-sm outline-none"
              placeholder="نام کامل محصول"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">
              اسلاگ (URL)
            </label>
            <input
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              className="clay-input w-full p-3 text-sm outline-none"
              placeholder="product-slug"
              dir="ltr"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">
              توضیح کوتاه
            </label>
            <input
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="clay-input w-full p-3 text-sm outline-none"
              placeholder="یک جمله کوتاه..."
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">
              برند / سازنده
            </label>
            <input
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="clay-input w-full p-3 text-sm outline-none"
              placeholder="نام برند"
            />
          </div>
        </div>

        <div>
          <label className="text-sm text-muted-foreground mb-1 block">
            توضیحات کامل
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="clay-input w-full p-3 text-sm outline-none min-h-[120px]"
            placeholder="توضیحات جامع محصول..."
          />
        </div>

        {/* قیمت و موجودی */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">
              قیمت (تومان) *
            </label>
            <input
              type="number"
              value={price || ""}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="clay-input w-full p-3 text-sm outline-none"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">
              قیمت ویژه
            </label>
            <input
              type="number"
              value={salePrice || ""}
              onChange={(e) =>
                setSalePrice(Number(e.target.value) || undefined)
              }
              className="clay-input w-full p-3 text-sm outline-none"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">
              موجودی انبار *
            </label>
            <input
              type="number"
              value={stock || ""}
              onChange={(e) => setStock(Number(e.target.value))}
              className="clay-input w-full p-3 text-sm outline-none"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">
              آستانه هشدار
            </label>
            <input
              type="number"
              value={stockAlert || ""}
              onChange={(e) => setStockAlert(Number(e.target.value))}
              className="clay-input w-full p-3 text-sm outline-none"
            />
          </div>
        </div>

        {/* دسته‌بندی */}
        <div>
          <label className="text-sm text-muted-foreground mb-1 block">
            دسته‌بندی *
          </label>
          <SearchableSelect
            options={categoryOptions}
            value={categoryId}
            onChange={setCategoryId}
            placeholder="انتخاب دسته‌بندی"
            searchPlaceholder="جستجو..."
          />
        </div>

        {/* ویژگی‌های داینامیک */}
        {availableFeatures.length > 0 && (
          <div className="clay-surface p-4 space-y-3 rounded-2xl">
            <div className="flex items-center gap-2">
              <div className="h-1 w-1 rounded-full bg-primary" />
              <h3 className="text-sm font-semibold text-muted-foreground">
                ویژگی‌های «{selectedCategory?.name}»
              </h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {availableFeatures.map((feat) => (
                <div key={feat.key}>
                  <label className="text-[11px] text-muted-foreground mb-0.5 block">
                    {feat.label}
                  </label>
                  <input
                    value={features[feat.key] || ""}
                    onChange={(e) =>
                      setFeatures({
                        ...features,
                        [feat.key]: e.target.value,
                      })
                    }
                    className="clay-input w-full px-3 py-2 text-xs outline-none"
                    placeholder={feat.label}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* برچسب‌ها */}
        <div>
          <label className="text-sm text-muted-foreground mb-1 block">
            برچسب‌ها (با کاما جدا کنید)
          </label>
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="clay-input w-full p-3 text-sm outline-none"
            placeholder="برچسب۱, برچسب۲"
          />
        </div>

        {/* تصاویر */}
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">
            تصاویر محصول
          </label>
          <ImageUpload
            images={productImages}
            onChange={setProductImages}
            maxImages={10}
            maxSizeMB={5}
          />
        </div>

        {/* فعال/ویژه */}
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="accent-primary"
            />
            <span className="text-sm font-medium">محصول ویژه</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="accent-primary"
            />
            <span className="text-sm font-medium">فعال</span>
          </label>
        </div>

        {/* دکمه‌ها */}
        <div className="flex gap-3 pt-4 border-t">
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="clay-button flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}{" "}
            ذخیره تغییرات
          </button>
          <Link
            to="/dashboard/products"
            className="clay-button flex items-center gap-2 px-5 py-2.5 text-sm bg-muted text-foreground"
          >
            <ArrowRight className="h-4 w-4" /> بازگشت
          </Link>
        </div>
      </div>
    </div>
  );
}
