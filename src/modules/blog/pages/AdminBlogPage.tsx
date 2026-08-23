import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Edit3, Trash2, Eye, Clock, User, Tag, Search, FileText } from "lucide-react";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/ConfirmDialog";

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  date: number;
  status: "draft" | "published";
  image?: string;
  tags: string[];
}

const INITIAL_POSTS: BlogPost[] = [
  {
    id: "1",
    title: "راهنمای جامع خرید گوشی هوشمند در سال ۱۴۰۵",
    excerpt: "در این مقاله به بررسی نکات مهم هنگام خرید گوشی هوشمند می‌پردازیم.",
    content: "محتوای کامل مقاله...",
    category: "راهنما",
    author: "تیم فنی",
    date: Date.now() - 2 * 86400000,
    status: "published",
    image: "https://picsum.photos/seed/blog-phone/800/400",
    tags: ["موبایل", "راهنمای خرید"],
  },
  {
    id: "2",
    title: "۱۰ نکته برای بهبود عمر باتری لپتاپ",
    excerpt: "با رعایت این نکات ساده می‌توانید عمر باتری لپتاپ خود را افزایش دهید.",
    content: "محتوای کامل مقاله...",
    category: "فنی",
    author: "علی محمدی",
    date: Date.now() - 5 * 86400000,
    status: "published",
    tags: ["لپتاپ", "نکته فنی"],
  },
];

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>(INITIAL_POSTS);
  const confirmDialog = useConfirm();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [form, setForm] = useState({ title: "", excerpt: "", content: "", category: "", author: "", tags: "" });

  const filtered = posts.filter((p) => p.title.includes(search) || p.category.includes(search) || p.tags.some((t) => t.includes(search)));

  const handleSave = () => {
    if (!form.title.trim()) { toast.error("عنوان الزامی است"); return; }
    const newPost: BlogPost = {
      id: editingPost?.id || Date.now().toString(),
      title: form.title,
      excerpt: form.excerpt,
      content: form.content,
      category: form.category || "عمومی",
      author: form.author || "ادمین",
      date: editingPost?.date || Date.now(),
      status: editingPost?.status || "draft",
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
    };
    if (editingPost) {
      setPosts((prev) => prev.map((p) => (p.id === editingPost.id ? newPost : p)));
      toast.success("مقاله ویرایش شد");
    } else {
      setPosts((prev) => [newPost, ...prev]);
      toast.success("مقاله جدید اضافه شد");
    }
    setShowForm(false); setEditingPost(null); setForm({ title: "", excerpt: "", content: "", category: "", author: "", tags: "" });
  };

  const handleEdit = (post: BlogPost) => {
    setEditingPost(post);
    setForm({ title: post.title, excerpt: post.excerpt, content: post.content, category: post.category, author: post.author, tags: post.tags.join(", ") });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!await confirmDialog({ title: "حذف مقاله", message: "آیا از حذف این مقاله مطمئن هستید؟", variant: "danger" })) return;
    setPosts((prev) => prev.filter((p) => p.id !== id));
    toast.success("مقاله حذف شد");
  };

  const toggleStatus = (id: string) => {
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, status: p.status === "published" ? "draft" : "published" } : p)));
  };

  return (
    <div className="space-y-6">
      {/* هدر */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">بلاگ و اخبار</h1>
          <p className="text-sm text-muted-foreground mt-1">مدیریت مقالات و اخبار سایت</p>
        </div>
        <button onClick={() => { setShowForm(true); setEditingPost(null); setForm({ title: "", excerpt: "", content: "", category: "", author: "", tags: "" }); }} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
          <Plus className="h-4 w-4" /> مقاله جدید
        </button>
      </div>

      {/* جستجو */}
      <div className="relative max-w-sm">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="جستجوی مقالات..." className="w-full pr-10 pl-4 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/20" />
      </div>

      {/* آمار */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "کل مقالات", value: posts.length, icon: FileText },
          { label: "منتشر شده", value: posts.filter((p) => p.status === "published").length, icon: Eye },
          { label: "پیش‌نویس", value: posts.filter((p) => p.status === "draft").length, icon: Edit3 },
          { label: "دسته‌بندی‌ها", value: new Set(posts.map((p) => p.category)).size, icon: Tag },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border p-4 bg-card">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <stat.icon className="h-3.5 w-3.5" /> {stat.label}
            </div>
            <p className="text-xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* فرم */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="rounded-xl border p-6 bg-card space-y-4">
            <h3 className="font-semibold">{editingPost ? "ویرایش مقاله" : "مقاله جدید"}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="عنوان مقاله" className="w-full px-4 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/20" />
              <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="دسته‌بندی" className="w-full px-4 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/20" />
              <input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} placeholder="نویسنده" className="w-full px-4 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/20" />
              <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="تگ‌ها (با کاما جدا کنید)" className="w-full px-4 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/20" />
            </div>
            <textarea value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} placeholder="خلاصه مقاله" rows={2} className="w-full px-4 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/20 resize-none" />
            <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="محتوای مقاله" rows={6} className="w-full px-4 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/20 resize-none" />
            <div className="flex gap-2">
              <button onClick={handleSave} className="bg-primary text-primary-foreground px-6 py-2 rounded-xl text-sm font-semibold hover:opacity-90">{editingPost ? "ذخیره" : "افزودن"}</button>
              <button onClick={() => { setShowForm(false); setEditingPost(null); }} className="px-6 py-2 rounded-xl text-sm border hover:bg-muted">انصراف</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* لیست مقالات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((post) => (
          <motion.div key={post.id} layout className="rounded-xl border bg-card overflow-hidden hover:shadow-lg transition-shadow">
            {post.image && <div className="h-40 bg-muted overflow-hidden"><img src={post.image} alt={post.title} className="w-full h-full object-cover" /></div>}
            <div className="p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${post.status === "published" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                  {post.status === "published" ? "منتشر شده" : "پیش‌نویس"}
                </span>
                <span className="text-[10px] text-muted-foreground">{post.category}</span>
              </div>
              <h3 className="font-semibold text-sm line-clamp-2">{post.title}</h3>
              <p className="text-xs text-muted-foreground line-clamp-2">{post.excerpt}</p>
              <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-1"><User className="h-3 w-3" />{post.author}</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{new Date(post.date).toLocaleDateString("fa-IR")}</span>
              </div>
              {post.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {post.tags.map((tag) => <span key={tag} className="text-[10px] bg-muted px-2 py-0.5 rounded-full">{tag}</span>)}
                </div>
              )}
              <div className="flex gap-1 pt-1">
                <button onClick={() => toggleStatus(post.id)} className="text-[10px] px-2 py-1 rounded-lg border hover:bg-muted">{post.status === "published" ? "آرشیو" : "انتشار"}</button>
                <button onClick={() => handleEdit(post)} className="text-[10px] px-2 py-1 rounded-lg border hover:bg-muted flex items-center gap-1"><Edit3 className="h-3 w-3" />ویرایش</button>
                <button onClick={() => handleDelete(post.id)} className="text-[10px] px-2 py-1 rounded-lg border hover:bg-destructive/10 hover:text-destructive flex items-center gap-1"><Trash2 className="h-3 w-3" />حذف</button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && <div className="text-center py-12 text-muted-foreground text-sm">مقاله‌ای یافت نشد</div>}
    </div>
  );
}
