import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Plus, FolderTree, Trash2, ChevronRight, ChevronDown } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

function CategoryItem({ category, allCategories, depth = 0 }: { category: any; allCategories: any[]; depth?: number }) {
  const [expanded, setExpanded] = useState(true);
  const removeCategory = useMutation(api.categories.remove);
  const children = allCategories.filter((c) => c.parentId === category._id);

  return (
    <div>
      <div className="clay-surface p-3 flex items-center gap-2" style={{ marginRight: `${depth * 24}px` }}>
        {children.length > 0 ? (
          <button onClick={() => setExpanded(!expanded)} className="text-muted-foreground">
            {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
        ) : (
          <div className="w-4" />
        )}
        <FolderTree className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium flex-1">{category.name}</span>
        <span className="text-xs text-muted-foreground">سطح {category.level}</span>
        <button
          onClick={() => {
            removeCategory({ categoryId: category._id });
            toast.success("حذف شد");
          }}
          className="text-red-500 hover:text-red-700"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      {expanded && children.map((child) => (
        <CategoryItem key={child._id} category={child} allCategories={allCategories} depth={depth + 1} />
      ))}
    </div>
  );
}

export default function CategoryListPage() {
  const categories = useQuery(api.categories.list);
  const createCategory = useMutation(api.categories.create);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState<string>("");
  const [description, setDescription] = useState("");

  const rootCategories = categories?.filter((c) => !c.parentId) ?? [];

  const handleCreate = async () => {
    if (!name) {
      toast.error("نام دسته‌بندی را وارد کنید");
      return;
    }
    try {
      await createCategory({
        name,
        parentId: (parentId || undefined) as any,
        description: description || undefined,
      });
      toast.success("دسته‌بندی ایجاد شد");
      setShowForm(false);
      setName("");
      setParentId("");
      setDescription("");
    } catch {
      toast.error("خطا در ایجاد");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">دسته‌بندی‌ها</h1>
          <p className="text-sm text-muted-foreground">مدیریت درختی دسته‌بندی‌ها</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
          <Plus className="h-4 w-4" /> دسته جدید
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="نام دسته‌بندی" className="clay-input p-3 text-sm outline-none" />
            <select value={parentId} onChange={(e) => setParentId(e.target.value)} className="clay-input p-3 text-sm outline-none">
              <option value="">دسته اصلی</option>
              {categories?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="توضیحات (اختیاری)" className="clay-input w-full p-3 text-sm outline-none" />
          <div className="flex gap-2">
            <button onClick={handleCreate} className="clay-button px-4 py-2 text-sm font-semibold">ذخیره</button>
            <button onClick={() => setShowForm(false)} className="clay-button px-4 py-2 text-sm bg-muted text-foreground">لغو</button>
          </div>
        </motion.div>
      )}

      <div className="clay-card p-4 space-y-2">
        {rootCategories.length === 0 ? (
          <div className="text-center py-8">
            <FolderTree className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">هنوز دسته‌بندی‌ای ایجاد نشده</p>
          </div>
        ) : (
          rootCategories.map((cat) => (
            <CategoryItem key={cat._id} category={cat} allCategories={categories || []} />
          ))
        )}
      </div>
    </div>
  );
}
