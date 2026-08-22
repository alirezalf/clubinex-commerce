import { useState, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Settings, Search, ChevronDown, ChevronRight } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

interface Feature {
  key: string;
  label: string;
}

export default function FeaturesPage() {
  const categories = useQuery(api.categories.list) || [];
  const addFeature = useMutation(api.categories.addFeature);
  const removeFeature = useMutation(api.categories.removeFeature);

  const [selectedCat, setSelectedCat] = useState<string>("");
  const [featureKey, setFeatureKey] = useState("");
  const [featureLabel, setFeatureLabel] = useState("");
  const [search, setSearch] = useState("");
  const [expandedCats, setExpandedCats] = useState<Set<string>>(new Set());

  const filteredCategories = useMemo(() => {
    if (!search) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.slug.toLowerCase().includes(search.toLowerCase())
    );
  }, [categories, search]);

  const toggleExpand = (id: string) => {
    setExpandedCats((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleAddFeature = async () => {
    if (!selectedCat || !featureKey.trim() || !featureLabel.trim()) return;
    try {
      await addFeature({
        categoryId: selectedCat as Id<"categories">,
        key: featureKey.trim(),
        label: featureLabel.trim(),
      });
      setFeatureKey("");
      setFeatureLabel("");
    } catch (e) {
      console.error(e);
    }
  };

  const handleRemoveFeature = async (categoryId: string, key: string) => {
    if (!confirm("آیا از حذف این ویژگی اطمینان دارید؟")) return;
    try {
      await removeFeature({
        categoryId: categoryId as Id<"categories">,
        key,
      });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">ویژگی محصولات</h1>
          <p className="text-muted-foreground mt-1">
            ویژگی‌های هر دسته‌بندی را تعریف کنید تا هنگام افزودن محصول قابل مقداردهی باشند.
          </p>
        </div>
        <Settings className="w-6 h-6 text-muted-foreground" />
      </div>

      {/* Add Feature Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">افزودن ویژگی جدید</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="text-sm font-medium mb-1 block">دسته‌بندی</label>
              <select
                value={selectedCat}
                onChange={(e) => setSelectedCat(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              >
                <option value="">انتخاب دسته‌بندی...</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">کلید ویژگی (انگلیسی)</label>
              <Input
                value={featureKey}
                onChange={(e) => setFeatureKey(e.target.value)}
                placeholder="مثال: ram, camera, color"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">عنوان ویژگی (فارسی)</label>
              <Input
                value={featureLabel}
                onChange={(e) => setFeatureLabel(e.target.value)}
                placeholder="مثال: حافظه رم، دوربین، رنگ"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handleAddFeature} className="w-full">
                <Plus className="w-4 h-4 ml-1" />
                افزودن ویژگی
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Categories List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">ویژگی‌های تعریف شده</CardTitle>
            <div className="relative">
              <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="جستجوی دسته‌بندی..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-9 w-64"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredCategories.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">دسته‌بندی یافت نشد</p>
          ) : (
            <div className="space-y-2">
              {filteredCategories.map((cat) => {
                const features: Feature[] = cat.features || [];
                const isExpanded = expandedCats.has(cat._id);
                return (
                  <div
                    key={cat._id}
                    className="border rounded-lg overflow-hidden transition-all"
                  >
                    <button
                      onClick={() => toggleExpand(cat._id)}
                      className="w-full flex items-center justify-between p-3 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                        <span className="font-medium">{cat.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {cat.slug}
                        </Badge>
                      </div>
                      <Badge variant="secondary">
                        {features.length} ویژگی
                      </Badge>
                    </button>
                    {isExpanded && (
                      <div className="p-3 pt-0 border-t">
                        {features.length === 0 ? (
                          <p className="text-sm text-muted-foreground py-3">
                            هنوز ویژگی تعریف نشده
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 mt-3">
                            {features.map((f) => (
                              <div
                                key={f.key}
                                className="flex items-center justify-between p-2 bg-muted/30 rounded-lg"
                              >
                                <div className="flex items-center gap-2">
                                  <Badge variant="outline" className="text-xs font-mono">
                                    {f.key}
                                  </Badge>
                                  <span className="text-sm">{f.label}</span>
                                </div>
                                <button
                                  onClick={() => handleRemoveFeature(cat._id, f.key)}
                                  className="text-red-500 hover:text-red-700 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}