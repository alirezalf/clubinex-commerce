import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { PERMISSIONS, PERMISSION_GROUPS, ROLES_FA } from "@/config/constants";
import { Shield, Plus } from "lucide-react";

export default function RoleListPage() {
  const roles = useQuery(api.roles.list);
  const [expanded, setExpanded] = useState<string | null>(null);

  const roleData = [
    { name: "admin", permissions: PERMISSIONS.map(p => p.key) },
    { name: "manager", permissions: ["products.view", "products.create", "products.edit", "orders.view", "orders.manage", "users.view", "reports.view", "discounts.manage"] },
    { name: "operator", permissions: ["products.view", "orders.view", "users.view"] },
    { name: "user", permissions: ["products.view"] },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">نقش‌ها و دسترسی‌ها</h1>
        <p className="text-sm text-muted-foreground mt-0.5">مدیریت سطوح دسترسی کاربران</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {roleData.map((role) => (
          <div key={role.name} className="clay-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <span className="font-semibold">{ROLES_FA[role.name] || role.name}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-mono">{role.name}</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {role.permissions.slice(0, 6).map(p => (
                <span key={p} className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary">{p}</span>
              ))}
              {role.permissions.length > 6 && <span className="text-[10px] text-muted-foreground">+{role.permissions.length - 6}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
