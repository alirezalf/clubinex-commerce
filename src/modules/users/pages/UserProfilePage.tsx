import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Save, User, Camera } from "lucide-react";

const GENDER_OPTIONS = [
  { value: "", label: "انتخاب کنید" },
  { value: "male", label: "مرد" },
  { value: "female", label: "زن" },
];

function getDefaultAvatar(gender: string, name?: string): string {
  const initial = name?.[0] || "?";
  const colors = gender === "female"
    ? ["ec4899", "f472b6", "a855f7", "8b5cf6"]
    : ["3b82f6", "6366f1", "0ea5e9", "6d28d9"];
  const color = colors[Math.floor(Math.random() * colors.length)] || "6366f1";
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(initial)}&background=${color}&color=fff&bold=true&size=128`;
}

export default function UserProfilePage() {
  const { user } = useAuth();
  const updateProfile = useMutation(api.users.updateProfile);
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [nationalCode, setNationalCode] = useState(user?.nationalCode || "");
  const [address, setAddress] = useState(user?.address || "");
  const [postalCode, setPostalCode] = useState(user?.postalCode || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [gender, setGender] = useState((user as any)?.gender || "");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const avatarUrl = avatar || getDefaultAvatar(gender, name);
      await updateProfile({ name, phone, nationalCode, address, postalCode, avatar: avatarUrl, gender });
      toast.success("پروفایل با موفقیت بروزرسانی شد.");
    } catch { toast.error("خطا در ذخیره‌سازی."); }
    finally { setIsSaving(false); }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold tracking-tight">پروفایل من</h1>

      {/* Avatar Section */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="clay-card p-6">
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="h-24 w-24 rounded-full overflow-hidden bg-muted border-4 border-primary/20">
              {avatar ? (
                <img src={avatar} alt={name} className="h-full w-full object-cover" />
              ) : (
                <div className="h-full flex items-center justify-center text-3xl font-bold text-primary">
                  {name?.[0] || "?"}
                </div>
              )}
            </div>
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold mb-1">{name || "کاربر"}</p>
            <p className="text-xs text-muted-foreground mb-3">{user?.email || "ایمیل ثبت‌نشده"}</p>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">لینک تصویر پروفایل</label>
              <div className="flex gap-2">
                <input value={avatar} onChange={(e) => setAvatar(e.target.value)} placeholder="https://example.com/avatar.jpg" className="clay-input flex-1 p-2 text-xs outline-none" dir="ltr" />
                <button onClick={() => { setAvatar(getDefaultAvatar(gender, name)); toast.success("آواتار پیش‌فرض اعمال شد."); }} className="clay-icon flex h-9 w-9 items-center justify-center rounded-lg bg-muted hover:bg-accent transition-colors" title="آواتار پیش‌فرض">
                  <Camera className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Info Section */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="clay-card p-6 space-y-4">
        <h3 className="font-semibold text-sm flex items-center gap-2"><User className="h-4 w-4 text-primary" /> اطلاعات شخصی</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">ایمیل</label>
            <input value={user?.email || ""} readOnly className="clay-input w-full p-3 text-sm outline-none text-muted-foreground" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">نام و نام خانوادگی</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">جنسیت</label>
            <select value={gender} onChange={(e) => setGender(e.target.value)} className="clay-input w-full p-3 text-sm outline-none">
              {GENDER_OPTIONS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">شماره تلفن</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="۰۹۱۲۱۲۳۴۵۶۷" className="clay-input w-full p-3 text-sm outline-none" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">کد ملی</label>
            <input value={nationalCode} onChange={(e) => setNationalCode(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" maxLength={10} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">کد پستی</label>
            <input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className="clay-input w-full p-3 text-sm outline-none" maxLength={10} />
          </div>
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">آدرس کامل</label>
          <textarea value={address} onChange={(e) => setAddress(e.target.value)} className="clay-input w-full p-3 text-sm outline-none min-h-[80px]" placeholder="خیابان، کوچه، شماره پلاک..." />
        </div>
      </motion.div>

      {/* Password Change Info */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="clay-card p-6">
        <h3 className="font-semibold text-sm mb-3">تغییر رمز عبور</h3>
        <p className="text-sm text-muted-foreground mb-4">برای تغییر رمز عبور، از طریق ایمیل خود اقدام کنید. لینک بازنشانی رمز به ایمیل شما ارسال خواهد شد.</p>
        <p className="text-xs text-muted-foreground">نکته: در مرحله توسعه، رمز عبور از طریق OTP ایمیل مدیریت می‌شود.</p>
      </motion.div>

      {/* Save */}
      <div className="flex justify-end">
        <button onClick={handleSave} disabled={isSaving} className="clay-button flex items-center gap-2 px-8 py-3 text-sm font-semibold">
          <Save className="h-4 w-4" /> {isSaving ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </button>
      </div>
    </div>
  );
}
