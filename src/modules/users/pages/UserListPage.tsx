import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useMemo } from "react";
import { Search, Users, Shield, ShieldOff, ChevronLeft, ChevronRight, Key, Edit3, Trash2 } from "lucide-react";
import { toast } from "sonner";

const PAGE_SIZE = 15;

export default function UserListPage() {
  const users = useQuery(api.users.list);
  const updateRole = useMutation(api.users.updateRole);
  const toggleActive = useMutation(api.users.toggleActive);
  const currentUser = useQuery(api.users.currentUser);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [resetUserId, setResetUserId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const filtered = useMemo(() => {
    if (!users) return [];
    if (!search) return users;
    const q = search.toLowerCase();
    return users.filter((u: any) => (u.name || "").toLowerCase().includes(q) || (u.email || "").toLowerCase().includes(q) || (u.phone || "").includes(q) || (u.nationalCode || "").includes(q));
  }, [users, search]);

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const handleRoleChange = async (userId: string, role: string) => {
    try { await updateRole({ userId: userId as any, role }); toast.success("نقش کاربر تغییر کرد."); }
    catch { toast.error("خطا در تغییر نقش."); }
  };

  const handleToggleActive = async (userId: string) => {
    try { await toggleActive({ userId: userId as any }); toast.success("وضعیت کاربر تغییر کرد."); }
    catch { toast.error("خطا در تغییر وضعیت."); }
  };

  const resetUserPassword = useMutation(api.users.resetUserPassword);
  const adminUpdateUser = useMutation(api.users.adminUpdateUser);
  const [editUserId, setEditUserId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState("");

  const handlePasswordReset = async () => {
    if (!resetUserId) return;
    try {
      await resetUserPassword({ userId: resetUserId as any });
      toast.success("بازنشانی رمز عبور با موفقیت انجام شد.");
      setResetUserId(null); setNewPassword("");
    } catch { toast.error("خطا در تغییر رمز."); }
  };

  const handleEditUser = async () => {
    if (!editUserId || !editName.trim()) return;
    try {
      await adminUpdateUser({ userId: editUserId as any, name: editName, role: editRole || undefined });
      toast.success("کاربر ویرایش شد.");
      setEditUserId(null); setEditName(""); setEditRole("");
    } catch { toast.error("خطا در ویرایش."); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">مدیریت کاربران</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{filtered.length} کاربر ثبت شده</p>
      </div>

      <div className="clay-card p-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="جستجو بر اساس نام، ایمیل، تلفن یا کد ملی..." className="clay-input w-full h-10 pl-9 pr-3 text-sm outline-none" />
        </div>
      </div>

      <div className="clay-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="p-3 text-right text-xs font-medium text-muted-foreground w-8">#</th>
              <th className="p-3 text-right text-xs font-medium text-muted-foreground">نام</th>
              <th className="p-3 text-right text-xs font-medium text-muted-foreground">ایمیل</th>
              <th className="p-3 text-right text-xs font-medium text-muted-foreground">تلفن</th>
              <th className="p-3 text-center text-xs font-medium text-muted-foreground">نقش</th>
              <th className="p-3 text-center text-xs font-medium text-muted-foreground">وضعیت</th>
              <th className="p-3 text-center text-xs font-medium text-muted-foreground">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr><td colSpan={7} className="p-8 text-center text-muted-foreground text-xs">کاربری یافت نشد.</td></tr>
            ) : paginated.map((u: any, i: number) => (
              <tr key={u._id} className="border-b hover:bg-muted/30 transition-colors">
                <td className="p-3 text-xs text-muted-foreground">{(page - 1) * PAGE_SIZE + i + 1}</td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    {u.avatar ? <img src={u.avatar} alt="" className="w-7 h-7 rounded-full object-cover" /> : <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">{(u.name || "ک")[0]}</div>}
                    <span className="font-medium text-xs">{u.name || "—"}</span>
                  </div>
                </td>
                <td className="p-3 text-xs" dir="ltr">{u.email || "—"}</td>
                <td className="p-3 text-xs" dir="ltr">{u.phone || "—"}</td>
                <td className="p-3 text-center">
                  <select value={u.role || "user"} onChange={(e) => handleRoleChange(u._id, e.target.value)} className="clay-input px-2 py-1 text-[11px] outline-none">
                    <option value="admin">مدیر کل</option>
                    <option value="manager">مدیر فروش</option>
                    <option value="operator">اپراتور</option>
                    <option value="representative">نماینده فروش</option>
                    <option value="user">کاربر عادی</option>
                    <option value="member">عضو</option>
                  </select>
                </td>
                <td className="p-3 text-center">
                  <button onClick={() => handleToggleActive(u._id)} className={`text-[10px] px-2 py-0.5 rounded-full transition-colors ${u.isActive !== false ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200" : "bg-rose-100 text-rose-700 hover:bg-rose-200"}`}>
                    {u.isActive !== false ? "فعال" : "غیرفعال"}
                  </button>
                </td>
                <td className="p-3 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button onClick={() => { setEditUserId(u._id); setEditName(u.name || ""); setEditRole(u.role || "user"); }} className="p-1.5 rounded-lg hover:bg-muted transition-colors" title="ویرایش">
                      <Edit3 className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                    <button onClick={() => { setResetUserId(u._id); setNewPassword(""); }} className="p-1.5 rounded-lg hover:bg-amber-50 transition-colors" title="تغییر رمز">
                      <Key className="h-3.5 w-3.5 text-amber-600" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground py-2">
          <span>صفحه {page} از {totalPages} — مجموع {filtered.length} رکورد</span>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page <= 1} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const start = Math.max(1, Math.min(page - 2, totalPages - 4));
              const p = start + i;
              if (p > totalPages) return null;
              return <button key={p} onClick={() => setPage(p)} className={`w-7 h-7 rounded-lg text-xs font-medium ${p === page ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>{p}</button>;
            })}
            <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page >= totalPages} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {resetUserId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setResetUserId(null)}>
          <div className="bg-background rounded-2xl max-w-sm w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-sm">بازنشانی رمز عبور کاربر</h3>
            <p className="text-xs text-muted-foreground">یک لینک بازنشانی رمز عبور به ایمیل این کاربر ارسال می‌شود.</p>
            <div className="flex gap-2">
              <button onClick={handlePasswordReset} className="clay-button px-4 py-2 text-sm font-semibold">ارسال لینک بازنشانی</button>
              <button onClick={() => setResetUserId(null)} className="clay-button px-4 py-2 text-sm bg-muted text-foreground">انصراف</button>
            </div>
          </div>
        </div>
      )}

      {editUserId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setEditUserId(null)}>
          <div className="bg-background rounded-2xl max-w-sm w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-sm">ویرایش کاربر</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">نام</label>
                <input value={editName} onChange={(e) => setEditName(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" placeholder="نام کاربر" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">نقش</label>
                <select value={editRole} onChange={(e) => setEditRole(e.target.value)} className="clay-input w-full p-3 text-sm outline-none">
                  <option value="admin">مدیر کل</option>
                  <option value="manager">مدیر فروش</option>
                  <option value="operator">اپراتور</option>
                  <option value="representative">نماینده فروش</option>
                  <option value="user">کاربر عادی</option>
                  <option value="member">عضو</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={handleEditUser} className="clay-button px-4 py-2 text-sm font-semibold">ذخیره</button>
              <button onClick={() => setEditUserId(null)} className="clay-button px-4 py-2 text-sm bg-muted text-foreground">انصراف</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
