import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { User, Save } from "lucide-react";

export default function UserProfilePage() {
  const { user } = useAuth();
  const updateProfile = useMutation(api.users.updateProfile);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [nationalCode, setNationalCode] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setAddress(user.address || "");
      setPostalCode(user.postalCode || "");
      setNationalCode(user.nationalCode || "");
    }
  }, [user]);

  const handleSave = async () => {
    try {
      await updateProfile({ name: name || undefined, phone: phone || undefined, address: address || undefined, postalCode: postalCode || undefined, nationalCode: nationalCode || undefined });
      toast.success("پروفایل با موفقیت بروزرسانی شد.");
    } catch { toast.error("خطا در ذخیره‌سازی."); }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">پروفایل من</h1>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-6 space-y-4">
        <div className="flex items-center gap-4 mb-4">
          <div className="clay-icon flex h-16 w-16 items-center justify-center bg-primary/10 text-primary text-xl font-bold">{user?.name?.[0] || "؟"}</div>
          <div><p className="font-semibold">{user?.name || "کاربر"}</p><p className="text-sm text-muted-foreground">{user?.email || ""}</p><p className="text-[11px] text-muted-foreground mt-1">نقش: {user?.role || "user"}</p></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-sm text-muted-foreground mb-1 block">نام و نام خانوادگی</label><input value={name} onChange={(e) => setName(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" /></div>
          <div><label className="text-sm text-muted-foreground mb-1 block">شماره تماس</label><input value={phone} onChange={(e) => setPhone(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" placeholder="۰۹۱۲۱۲۳۴۵۶۷" /></div>
          <div><label className="text-sm text-muted-foreground mb-1 block">کد ملی</label><input value={nationalCode} onChange={(e) => setNationalCode(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" placeholder="۱۲۳۴۵۶۷۸۹۰" maxLength={10} /></div>
          <div><label className="text-sm text-muted-foreground mb-1 block">کد پستی</label><input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" placeholder="۱۲۳۴۵۶۷۸۹۰" maxLength={10} /></div>
        </div>
        <div><label className="text-sm text-muted-foreground mb-1 block">آدرس کامل</label><textarea value={address} onChange={(e) => setAddress(e.target.value)} className="clay-input w-full p-3 text-sm outline-none min-h-[80px]" placeholder="خیابان، کوچه، پلاک..." /></div>
        <button onClick={handleSave} className="clay-button flex items-center gap-2 px-6 py-3 text-sm font-semibold"><Save className="h-4 w-4" /> ذخیره تغییرات</button>
      </motion.div>
    </div>
  );
}
