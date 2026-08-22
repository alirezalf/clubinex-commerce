import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import { Shield, UserCheck, UserX, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const roleLabels: Record<string, string> = {
  admin: "مدیر",
  manager: "مدیر فروشگاه",
  operator: "اپراتور",
  user: "کاربر",
  member: "عضو",
};

export default function UserListPage() {
  const { user } = useAuth();
  const users = useQuery(api.users.list);
  const updateRole = useMutation(api.users.updateRole);
  const toggleActive = useMutation(api.users.toggleActive);
  const [search, setSearch] = useState("");

  if (user?.role !== "admin") {
    return (
      <div className="clay-card p-12 text-center">
        <p className="text-muted-foreground">دسترسی غیرمجاز</p>
      </div>
    );
  }

  const filtered = users?.filter(
    (u) =>
      !search ||
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.phone?.includes(search)
  ) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">مدیریت کاربران</h1>
        <p className="text-sm text-muted-foreground">{users?.length ?? 0} کاربر ثبت‌شده</p>
      </div>

      <div className="clay-card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو بر اساس نام، ایمیل یا تلفن..."
            className="clay-input h-10 w-full pl-9 pr-3 text-sm outline-none"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((u, i) => (
          <motion.div
            key={u._id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            className="clay-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="clay-icon flex h-10 w-10 items-center justify-center bg-primary/10 text-primary text-sm font-bold">
                {u.name?.[0] || "؟"}
              </div>
              <div>
                <p className="font-semibold text-sm">{u.name || "بدون نام"}</p>
                <p className="text-xs text-muted-foreground">{u.email || u.phone || "—"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`clay-badge px-3 py-1 text-xs ${
                u.role === "admin" ? "bg-red-100 text-red-700" :
                u.role === "manager" ? "bg-purple-100 text-purple-700" :
                "bg-blue-100 text-blue-700"
              }`}>
                {roleLabels[u.role || "user"] || u.role}
              </span>
              <select
                value={u.role || "user"}
                onChange={(e) => {
                  updateRole({ userId: u._id, role: e.target.value });
                  toast.success("نقش بروزرسانی شد");
                }}
                className="clay-input px-2 py-1 text-xs outline-none"
              >
                <option value="admin">مدیر</option>
                <option value="manager">مدیر فروشگاه</option>
                <option value="operator">اپراتور</option>
                <option value="user">کاربر</option>
                <option value="member">عضو</option>
              </select>
              <button
                onClick={() => {
                  toggleActive({ userId: u._id });
                  toast.success(u.isActive === false ? "فعال شد" : "غیرفعال شد");
                }}
                className={`clay-icon flex h-8 w-8 items-center justify-center ${
                  u.isActive === false ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"
                }`}
              >
                {u.isActive === false ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
