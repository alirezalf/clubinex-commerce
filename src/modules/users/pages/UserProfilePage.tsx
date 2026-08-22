import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { User, Save, Camera, X } from "lucide-react";

export default function UserProfilePage() {
  const { user } = useAuth();
  const updateProfile = useMutation(api.users.updateProfile);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [nationalCode, setNationalCode] = useState("");
  const [avatar, setAvatar] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setAddress(user.address || "");
      setPostalCode(user.postalCode || "");
      setNationalCode(user.nationalCode || "");
      setAvatar(user.avatar || "");
    }
  }, [user]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("حجم تصویر بیشتر از ۵ مگابایت است.");
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast.error("فایل انتخابی تصویر نیست.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setAvatar(ev.target?.result as string);
      toast.success("تصویر پروفایل انتخاب شد. برای ذخیره دکمه را بزنید.");
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    try {
      await updateProfile({
        name: name || undefined,
        phone: phone || undefined,
        address: address || undefined,
        postalCode: postalCode || undefined,
        nationalCode: nationalCode || undefined,
        avatar: avatar || undefined,
      });
      toast.success("پروفایل با موفقیت بروزرسانی شد.");
    } catch { toast.error("خطا در ذخیره‌سازی."); }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">پروفایل من</h1>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-6 space-y-4">
        {/* Avatar Section */}
        <div className="flex items-center gap-5 mb-4">
          <div className="relative group">
            {avatar ? (
              <img src={avatar} alt={user?.name || ""} className="h-20 w-20 rounded-2xl object-cover border-2 border-primary/20 shadow-md" />
            ) : (
              <div className="clay-icon flex h-20 w-20 items-center justify-center bg-primary/10 text-primary text-2xl font-bold rounded-2xl">
                {user?.name?.[0] || "؟"}
              </div>
            )}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Camera className="h-5 w-5 text-white" />
            </button>
            {avatar && (
              <button
                onClick={() => { setAvatar(""); toast.info("تصویر پروفایل حذف شد."); }}
                className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-3 w-3" />
              </button>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </div>
          <div>
            <p className="font-semibold">{user?.name || "کاربر"}</p>
            <p className="text-sm text-muted-foreground">{user?.email || ""}</p>
            <p className="text-[11px] text-muted-foreground mt-1">نقش: {user?.role || "user"}</p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-xs text-primary hover:underline mt-1 block"
            >
              تغییر تصویر پروفایل
            </button>
          </div>
        </div>

        {/* Form Fields */}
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
