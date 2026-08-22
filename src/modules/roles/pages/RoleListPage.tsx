import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Plus, Shield, Trash2, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PERMISSIONS, PERMISSION_GROUPS } from "@/config/constants";

export default function RoleListPage() {
  const roles = useQuery(api.roles.list);
  const createRole = useMutation(api.roles.create);
  const removeRole = useMutation(api.roles.remove);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [nameFa, setNameFa] = useState("");
  const [selectedPerms, setSelectedPerms] = useState<string[]>([]);

  const handleCreate = async () => {
    if (!name || !nameFa) { toast.error("نام انگلیسی و فارسی نقش را وارد کنید."); return; }
    try {
      await createRole({ name, nameFa, permissions: selectedPerms });
      toast.success("نقش جدید با موفقیت ایجاد شد.");
      setShowForm(false); setName(""); setNameFa(""); setSelectedPerms([]);
    } catch { toast.error("خطا در ایجاد نقش."); }
  };

  const togglePerm = (perm: string) => {
    setSelectedPerms((prev) => prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]);
  };

  const toggleGroup = (group: string) => {
    const groupPerms = PERMISSIONS.filter((p) => p.group === group).map((p) => p.key);
    const allSelected = groupPerms.every((p) => selectedPerms.includes(p));
    if (allSelected) {
      setSelectedPerms((prev) => prev.filter((p) => !groupPerms.includes(p)));
    } else {
      setSelectedPerms((prev) => [...new Set([...prev, ...groupPerms])]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">نقش‌ها و دسترسی‌ها</h1>
          <p className="text-sm text-muted-foreground mt-0.5">تعریف نقش‌های کاربری و سطوح دسترسی</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
          <Plus className="h-4 w-4" /> نقش جدید
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">نام انگلیسی</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثلاً editor" className="clay-input p-3 text-sm outline-none" dir="ltr" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">نام فارسی</label>
              <input value={nameFa} onChange={(e) => setNameFa(e.target.value)} placeholder="مثلاً ویرایشگر" className="clay-input p-3 text-sm outline-none" />
            </div>
          </div>

          {/* Permissions grouped by category */}
          <div>
            <p className="text-sm font-medium mb-3">سطوح دسترسی</p>
            <div className="space-y-3">
              {PERMISSION_GROUPS.map((group) => {
                const groupPerms = PERMISSIONS.filter((p) => p.group === group);
                const selectedCount = groupPerms.filter((p) => selectedPerms.includes(p.key)).length;
                const allSelected = selectedCount === groupPerms.length;
                return (
                  <div key={group} className="clay-surface p-3 rounded-xl">
                    <button
                      type="button"
                      onClick={() => toggleGroup(group)}
                      className="flex items-center gap-2 mb-2 w-full text-right"
                    >
                      <div className={`flex h-5 w-5 items-center justify-center rounded border-2 transition-colors ${
                        allSelected ? "bg-primary border-primary" : "border-muted-foreground/30"
                      }`}>
                        {allSelected && <Check className="h-3 w-3 text-white" />}
                      </div>
                      <span className="text-sm font-semibold">{group}</span>
                      <span className="text-[10px] text-muted-foreground mr-auto">{selectedCount}/{groupPerms.length}</span>
                    </button>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-1.5 pr-7">
                      {groupPerms.map((perm) => (
                        <label key={perm.key} className="flex items-center gap-2 text-[11px] p-1.5 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                          <input
                            type="checkbox"
                            checked={selectedPerms.includes(perm.key)}
                            onChange={() => togglePerm(perm.key)}
                            className="accent-primary h-3 w-3"
                          />
                          <span className="font-medium">{perm.label}</span>
                          <span className="text-muted-foreground" dir="ltr">{perm.labelEn}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2">
            <button onClick={handleCreate} className="clay-button px-4 py-2 text-sm font-semibold">ذخیره نقش</button>
            <button onClick={() => setShowForm(false)} className="clay-button px-4 py-2 text-sm bg-muted text-foreground">انصراف</button>
          </div>
        </motion.div>
      )}

      {!roles || roles.length === 0 ? (
        <div className="clay-card p-12 text-center">
          <Shield className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">هنوز نقش سفارشی‌ای ایجاد نشده است.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {roles.map((r: any, i: number) => (
            <motion.div key={r._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="clay-card p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="clay-icon flex h-10 w-10 items-center justify-center bg-primary/10 text-primary rounded-xl"><Shield className="h-4 w-4" /></div>
                <div>
                  <p className="font-semibold text-sm">{r.nameFa} <span className="text-muted-foreground font-normal" dir="ltr">({r.name})</span></p>
                  <p className="text-[11px] text-muted-foreground">{r.permissions.length} سطح دسترسی · {r.isSystem ? "نقش پیش‌فرض سیستم" : "نقش سفارشی"}</p>
                </div>
              </div>
              {!r.isSystem && (
                <button onClick={() => { if (confirm("آیا از حذف این نقش مطمئن هستید؟")) { removeRole({ roleId: r._id }); toast.success("نقش حذف شد."); } }} className="clay-icon flex h-8 w-8 items-center justify-center rounded-lg bg-destructive/10 hover:bg-destructive/20 text-destructive transition-colors">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
