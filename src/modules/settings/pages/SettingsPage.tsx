import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { Settings, Globe, Share2, CreditCard, Mail, MessageSquare, Palette, Shield, FileText } from "lucide-react";
import { motion } from "framer-motion";

const sections = [
  { id: "general", label: "تنظیمات عمومی", icon: Settings },
  { id: "seo", label: "سئو", icon: Globe },
  { id: "social", label: "شبکه‌های اجتماعی", icon: Share2 },
  { id: "payment", label: "پرداخت", icon: CreditCard },
  { id: "email", label: "ایمیل", icon: Mail },
  { id: "sms", label: "پیامک", icon: MessageSquare },
  { id: "colors", label: "رنگ‌بندی", icon: Palette },
  { id: "captcha", label: "کپچا", icon: Shield },
];

function SettingsForm({ section }: { section: string }) {
  const settings = useQuery(api.settings.getByCategory, { category: section });
  const setSetting = useMutation(api.settings.set);
  const [values, setValues] = useState<Record<string, any>>({});

  const getVal = (key: string) => {
    const existing = settings?.find((s) => s.key === key);
    return values[key] ?? existing?.value ?? "";
  };

  const handleSave = async (key: string, value: any) => {
    try {
      await setSetting({ key, value, category: section, isPublic: true });
      toast.success("ذخیره شد");
    } catch {
      toast.error("خطا در ذخیره");
    }
  };

  const renderFields = () => {
    switch (section) {
      case "general":
        return (
          <div className="space-y-4">
            {[
              { key: "siteName", label: "نام سایت", placeholder: "Clay Commerce" },
              { key: "siteDescription", label: "توضیحات سایت", placeholder: "فروشگاه اینترنتی..." },
              { key: "sitePhone", label: "تلفن", placeholder: "۰۲۱-۱۲۳۴۵۶۷۸" },
              { key: "siteEmail", label: "ایمیل", placeholder: "info@example.com" },
              { key: "siteAddress", label: "آدرس", placeholder: "تهران..." },
            ].map((field) => (
              <div key={field.key}>
                <label className="text-sm text-muted-foreground mb-1 block">{field.label}</label>
                <div className="flex gap-2">
                  <input
                    value={getVal(field.key)}
                    onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                    placeholder={field.placeholder}
                    className="clay-input flex-1 p-3 text-sm outline-none"
                  />
                  <button onClick={() => handleSave(field.key, getVal(field.key))} className="clay-button px-4 py-2 text-sm">
                    ذخیره
                  </button>
                </div>
              </div>
            ))}
          </div>
        );
      case "seo":
        return (
          <div className="space-y-4">
            {[
              { key: "seoTitle", label: "عنوان سئو", placeholder: "فروشگاه آنلاین..." },
              { key: "seoDescription", label: "توضیحات سئو", placeholder: "توضیحات..." },
              { key: "seoKeywords", label: "کلمات کلیدی", placeholder: "فروشگاه, آنلاین, ..." },
            ].map((field) => (
              <div key={field.key}>
                <label className="text-sm text-muted-foreground mb-1 block">{field.label}</label>
                <div className="flex gap-2">
                  <input
                    value={getVal(field.key)}
                    onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                    placeholder={field.placeholder}
                    className="clay-input flex-1 p-3 text-sm outline-none"
                  />
                  <button onClick={() => handleSave(field.key, getVal(field.key))} className="clay-button px-4 py-2 text-sm">
                    ذخیره
                  </button>
                </div>
              </div>
            ))}
          </div>
        );
      case "social":
        return (
          <div className="space-y-4">
            {[
              { key: "instagram", label: "اینستاگرام", placeholder: "https://instagram.com/..." },
              { key: "telegram", label: "تلگرام", placeholder: "https://t.me/..." },
              { key: "whatsapp", label: "واتساپ", placeholder: "۰۹۱۲..." },
            ].map((field) => (
              <div key={field.key}>
                <label className="text-sm text-muted-foreground mb-1 block">{field.label}</label>
                <div className="flex gap-2">
                  <input
                    value={getVal(field.key)}
                    onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                    placeholder={field.placeholder}
                    className="clay-input flex-1 p-3 text-sm outline-none"
                  />
                  <button onClick={() => handleSave(field.key, getVal(field.key))} className="clay-button px-4 py-2 text-sm">
                    ذخیره
                  </button>
                </div>
              </div>
            ))}
          </div>
        );
      case "captcha":
        return (
          <div className="space-y-4">
            <div className="clay-surface p-4 flex items-center justify-between">
              <span className="text-sm font-medium">فعال‌سازی کپچا در صفحه ورود</span>
              <button
                onClick={() => handleSave("captchaEnabled", !getVal("captchaEnabled"))}
                className={`clay-icon flex h-8 w-12 items-center justify-center rounded-full transition-colors ${
                  getVal("captchaEnabled") ? "bg-primary" : "bg-muted"
                }`}
              >
                <div className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  getVal("captchaEnabled") ? "translate-x-3" : "-translate-x-1"
                }`} />
              </button>
            </div>
          </div>
        );
      default:
        return (
          <div className="space-y-4">
            {["apiKey", "apiSecret", "endpoint"].map((key) => (
              <div key={key}>
                <label className="text-sm text-muted-foreground mb-1 block">{key}</label>
                <div className="flex gap-2">
                  <input
                    value={getVal(key)}
                    onChange={(e) => setValues({ ...values, [key]: e.target.value })}
                    placeholder={key}
                    className="clay-input flex-1 p-3 text-sm outline-none"
                  />
                  <button onClick={() => handleSave(key, getVal(key))} className="clay-button px-4 py-2 text-sm">
                    ذخیره
                  </button>
                </div>
              </div>
            ))}
          </div>
        );
    }
  };

  return <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="clay-card p-6">{renderFields()}</motion.div>;
}

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("general");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">تنظیمات</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="clay-card p-3 space-y-1">
          {sections.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeSection === s.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              <s.icon className="h-4 w-4" />
              {s.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <SettingsForm section={activeSection} />
        </div>
      </div>
    </div>
  );
}
