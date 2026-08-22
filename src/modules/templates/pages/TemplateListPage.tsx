import { motion } from "framer-motion";
import { FileText, Plus, Code, Eye } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const defaultTemplates = [
  { name: "خوش‌آمدگویی", type: "registration", subject: "خوش آمدید!", body: "<h1>خوش آمدید {{name}}</h1>" },
  { name: "بازنشانی رمز", type: "forgot_password", subject: "بازنشانی رمز عبور", body: "<h1>لینک بازنشانی: {{link}}</h1>" },
  { name: "تایید سفارش", type: "order_confirmation", subject: "تایید سفارش {{orderNumber}}", body: "<h1>سفارش شما ثبت شد</h1>" },
  { name: "فاکتور", type: "invoice", subject: "فاکتور سفارش {{orderNumber}}", body: "<h1>فاکتور</h1>" },
];

export default function TemplateListPage() {
  const [templates] = useState(defaultTemplates);
  const [editing, setEditing] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">قالب‌های ایمیل</h1>
          <p className="text-sm text-muted-foreground">مدیریت قالب‌های ایمیل سیستم</p>
        </div>
        <button className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
          <Plus className="h-4 w-4" /> قالب جدید
        </button>
      </div>

      <div className="space-y-3">
        {templates.map((t, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            className="clay-card p-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="clay-icon flex h-10 w-10 items-center justify-center bg-primary/10 text-primary">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">موضوع: {t.subject}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setPreview(preview === t.type ? null : t.type)} className="clay-icon flex h-8 w-8 items-center justify-center bg-muted">
                  <Eye className="h-4 w-4" />
                </button>
                <button onClick={() => setEditing(editing === t.type ? null : t.type)} className="clay-icon flex h-8 w-8 items-center justify-center bg-muted">
                  <Code className="h-4 w-4" />
                </button>
              </div>
            </div>

            {editing === t.type && (
              <div className="mt-4">
                <textarea
                  defaultValue={t.body}
                  className="clay-input w-full p-3 text-sm outline-none min-h-[150px] font-mono"
                  placeholder="HTML قالب..."
                />
                <button
                  onClick={() => { toast.success("ذخیره شد"); setEditing(null); }}
                  className="clay-button px-4 py-2 text-sm font-semibold mt-2"
                >
                  ذخیره قالب
                </button>
              </div>
            )}

            {preview === t.type && (
              <div className="mt-4 clay-surface p-4" dangerouslySetInnerHTML={{ __html: t.body }} />
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
