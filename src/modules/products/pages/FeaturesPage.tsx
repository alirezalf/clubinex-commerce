import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Plus, Trash2, Settings, Tag, ChevronDown, ChevronRight } from "lucide-react";

export default function FeaturesPage() {
  const categories = useQuery(api.categories.list);
  const updateCategory = useMutation(api.categories.update);
  const [expandedCat, setExpandedCat] = useState<string | null>(null);
  const [newFeatureKey, setNewFeatureKey] = useState("");
  const [newFeatureLabel, setNewFeatureLabel] = useState("");

  const handleAddFeature = async (catId: string, existingFeatures: any[]) => {
    if (!newFeatureKey.trim() || !newFeatureLabel.trim()) {
      toast.error("کلید و عنوان ویژگی را وارد کنید.");
      return;
    }
    // Check duplicate key
    if (existingFeatures.some((f) => f.key === newFeatureKey.trim())) {
      toast.error("این کلید قبلاً تعریف شده.");
      return;
    }
    try {
      const newFeatures = [...existingFeatures, { key: newFeatureKey.trim(), label: newFeatureLabel.trim() }];
      await updateCategory({ categoryId: catId as any, features: newFeatures } as any);
      toast.success("ویژگی اضافه شد.");
      setNewFeatureKey("");
      setNewFeatureLabel("");
    } catch {
      toast.error("خطا در ذخیره‌سازی.");
    }
  };

  const handleRemoveFeature = async (catId: string, existingFeatures: any[], featureKey: string) => {
    if (!confirm("آیا از حذف این ویژگی مطمئن هستید؟")) return;
    try {
      const newFeatures = existingFeatures.filter((f) => f.key !== featureKey);
      await updateCategory({ categoryId: catId as any, features: newFeatures.length > 0 ? newFeatures : [] } as any);
      toast.success("ویژگی حذف شد.");
    } catch {
      toast.error("خطا در حذف.");
    }
  };

  const rootCategories = categories?.filter((c: any) => !c.parentId).sort((a: any, b: any) => a.order - b.order) || [];
  const allCategories = categories || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">ویژگی‌های محصولات</h1>
        <p className="text-sm text-muted-foreground mt-0.5">تعریف ویژگی‌های اختصاصی هر دسته‌بندی (مثلاً: RAM، دوربین، سایز و...)</p>
      </div>

      <div className="clay-card p-4 space-y-2">
        {allCategories.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground">
            <Settings className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>هنوز دسته‌بندی‌ای تعریف نشده است.</p>
          </div>
        ) : (
          allCategories.map((cat: any) => {
            const features = cat.features || [];
            const isExpanded = expandedCat === cat._id;
            return (
              <motion.div key={cat._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="clay-card overflow-hidden">
                <button
                  onClick={() => setExpandedCat(isExpanded ? null : cat._id)}
                  className="w-full flex items-center gap-3 p-4 text-right hover:bg-muted/30 transition-colors"
                >
                  <div className="clay-icon flex h-8 w-8 items-center justify-center bg-primary/10 text-primary shrink-0">
                    <Tag className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold">{cat.name}</p>
                    <p className="text-[10px] text-muted-foreground">/{cat.slug} • {features.length} ویژگی تعریف‌شده</p>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${features.length > 0 ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                    {features.length} ویژگی
                  </span>
                  {isExpanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                </button>

                {isExpanded && (
                  <div className="border-t p-4 space-y-3 bg-muted/10">
                    {/* Existing Features */}
                    {features.length > 0 && (
                      <div className="space-y-1.5">
                        {features.map((feat: any) => (
                          <div key={feat.key} className="flex items-center justify-between bg-white rounded-xl px-4 py-2.5 border border-gray-100">
                            <div className="flex items-center gap-3">
                              <span className="text-xs font-mono bg-muted px-2 py-0.5 rounded text-muted-foreground">{feat.key}</span>
                              <span className="text-sm font-medium">{feat.label}</span>
                            </div>
                            <button onClick={() => handleRemoveFeature(cat._id, features, feat.key)} className="text-rose-500 hover:text-rose-700 transition-colors">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add New Feature */}
                    <div className="flex items-end gap-3 pt-2">
                      <div className="flex-1">
                        <label className="text-[10px] text-muted-foreground mb-0.5 block">کلید (انگلیسی)</label>
                        <input
                          value={newFeatureKey}
                          onChange={(e) => setNewFeatureKey(e.target.value)}
                          placeholder="مثلاً: ram"
                          className="clay-input w-full px-3 py-2 text-xs outline-none"
                          dir="ltr"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="text-[10px] text-muted-foreground mb-0.5 block">عنوان (فارسی)</label>
                        <input
                          value={newFeatureLabel}
                          onChange={(e) => setNewFeatureLabel(e.target.value)}
                          placeholder="مثلاً: RAM (گیگابایت)"
                          className="clay-input w-full px-3 py-2 text-xs outline-none"
                        />
                      </div>
                      <button
                        onClick={() => handleAddFeature(cat._id, features)}
                        className="clay-button flex items-center gap-1.5 px-4 py-2 text-xs font-semibold shrink-0"
                      >
                        <Plus className="h-3.5 w-3.5" /> افزودن
                      </button>
                    </div>

                    {features.length === 0 && (
                      <p className="text-xs text-muted-foreground text-center py-2">هنوز ویژگی تعریف نشده. ویژگی‌هایی مثل RAM، دوربین، سایز و... اضافه کنید.</p>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })
        )}
      </div>

      {/* Quick Guide */}
      <div className="clay-card p-5">
        <h3 className="font-semibold text-sm mb-3">راهنمای استفاده</h3>
        <ul className="text-sm text-muted-foreground space-y-2">
          <li className="flex items-start gap-2">
            <span className="text-primary mt-0.5">۱.</span>
            <span>در این بخش برای هر <strong>دسته‌بندی</strong> ویژگی‌های اختصاصی تعریف کنید.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary mt-0.5">۲.</span>
            <span><strong>کلید</strong> باید انگلیسی و یکتا باشد (مثلاً: ram, camera, size).</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary mt-0.5">۳.</span>
            <span><strong>عنوان</strong> فارسی است که در فرم محصول نمایش داده می‌شود.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary mt-0.5">۴.</span>
            <span>هنگام <strong>افزودن محصول</strong> در آن دسته، فیلدهای ویژگی به صورت خودکار نمایش داده می‌شوند.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
