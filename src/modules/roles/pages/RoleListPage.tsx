import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Plus, Shield, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const ALL_PERMISSIONS = [
  "products.view", "products.create", "products.edit", "products.delete",
  "orders.view", "orders.edit", "orders.delete",
  "users.view", "users.edit", "users.delete",
  "categories.view", "categories.create", "categories.edit", "categories.delete",
  "settings.view", "settings.edit",
  "tickets.view", "tickets.reply", "tickets.delete",
  "discounts.view", "discounts.create", "discounts.edit", "discounts.delete",
  "reports.view", "shipping.view", "shipping.edit",
];

export default function RoleListPage() {
  const roles = useQuery(api.roles.list);
  const createRole = useMutation(api.roles.create);
  const removeRole = useMutation(api.roles.remove);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [nameFa, setNameFa] = useState("");
  const [selectedPerms, setSelectedPerms] = useState<string[]>([]);

  const handleCreate = async () => {
    if (!name || !nameFa) {
      toast.error("نام نقش را وارد کنید");
      return;
    }
    try {
      await createRole({ name, nameFa, permissions: selectedPerms });
      toast.success("نقش ایجاد شد");
      setShowForm(false);
      setName("");
      setNameFa("");
      setSelectedPerms([]);
    } catch {
      toast.error("خطا در ایجاد نقش");
    }
  };

  const togglePerm = (perm: string) => {
    setSelectedPerms((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">نقش‌ها و دسترسی‌ها</h1>
          <p className="text-sm text-muted-foreground">مدیریت نقش‌های کاربری</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
          <Plus className="h-4 w-4" /> نقش جدید
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="نام انگلیسی" className="clay-input p-3 text-sm outline-none" />
            <input value={nameFa} onChange={(e) => setNameFa(e.target.value)} placeholder="نام فارسی" className="clay-input p-3 text-sm outline-none" />
          </div>
          <div>
            <p className="text-sm font-medium mb-2">دسترسی‌ها</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {ALL_PERMISSIONS.map((perm) => (
                <label key={perm} className="flex items-center gap-2 text-sm clay-surface p-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedPerms.includes(perm)}
                    onChange={() => togglePerm(perm)}
                    className="accent-primary"
                  />
                  {perm}
                </label>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleCreate} className="clay-button px-4 py-2 text-sm font-semibold">ذخیره</button>
            <button onClick={() => setShowForm(false)} className="clay-button px-4 py-2 text-sm bg-muted text-foreground">لغو</button>
          </div>
        </motion.div>
      )}

      {!roles || roles.length === 0 ? (
        <div className="clay-card p-12 text-center">
          <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">هنوز نقشی ایجاد نشده</p>
        </div>
      ) : (
        <div className="space-y-3">
          {roles.map((r, i) => (
            <motion.div
              key={r._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="clay-card p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="clay-icon flex h-10 w-10 items-center justify-center bg-primary/10 text-primary">
                  <Shield className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{r.nameFa} ({r.name})</p>
                  <p className="text-xs text-muted-foreground">{r.permissions.length} دسترسی · {r.isSystem ? "سیستمی" : "سفارشی"}</p>
                </div>
              </div>
              {!r.isSystem && (
                <button onClick={() => { removeRole({ roleId: r._id }); toast.success("حذف شد"); }} className="text-red-500 hover:text-red-700">
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
