import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { User, Save } from "lucide-react";

export default function UserProfilePage() {
  const user = useQuery(api.users.currentUser);
  const updateProfile = useMutation(api.users.updateProfile);

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [postalCode, setPostalCode] = useState(user?.postalCode || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");

  const handleSave = async () => {
    try {
      await updateProfile({ name, phone, address, postalCode, avatar });
      toast.success("پروفایل ذخیره شد.");
    } catch { toast.error("خطا در ذخیره‌سازی."); }
  };

  if (!user) return <div className="p-8 text-center text-muted-foreground">در حال بارگذاری...</div>;

  const initial = name?.[0] || user?.email?.[0] || "ک";

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold tracking-tight">پروفایل من</h1>

      <div className="clay-card p-6 space-y-6">
        <div className="flex items-center gap-4">
          {avatar ? (
            <img src={avatar} alt="" className="w-16 h-16 rounded-full object-cover" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xl font-bold">{initial}</div>
          )}
          <div>
            <p className="font-semibold">{name || "بدون نام"}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="text-sm text-muted-foreground mb-1 block">نام</label><input value={name} onChange={(e) => setName(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" /></div>
          <div><label className="text-sm text-muted-foreground mb-1 block">تلفن</label><input value={phone} onChange={(e) => setPhone(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" dir="ltr" /></div>
          <div></div>
          <div><label className="text-sm text-muted-foreground mb-1 block">کد پستی</label><input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" dir="ltr" /></div>
        </div>
        <div><label className="text-sm text-muted-foreground mb-1 block">آدرس</label><textarea value={address} onChange={(e) => setAddress(e.target.value)} className="clay-input w-full p-3 text-sm outline-none min-h-[80px]" /></div>
        <div><label className="text-sm text-muted-foreground mb-1 block">آدرس تصویر پروفایل</label><input value={avatar} onChange={(e) => setAvatar(e.target.value)} placeholder="https://..." className="clay-input w-full p-3 text-sm outline-none" dir="ltr" /></div>

        <button onClick={handleSave} className="clay-button flex items-center gap-2 px-6 py-2.5 text-sm font-semibold">
          <Save className="h-4 w-4" /> ذخیره تغییرات
        </button>
      </div>
    </div>
  );
}
