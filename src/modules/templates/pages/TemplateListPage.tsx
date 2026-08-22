import { motion } from "framer-motion";
import { FileText, Plus, Code, Eye } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const defaultTemplates = [
  { name: "خوش‌آمدگویی هنگام ثبت‌نام", type: "registration", subject: "به Clubinex خوش آمدید!", body: "<h1>سلام {{name}}!</h1><p>از پیوستن شما به خانواده Clubinex خوشحالیم.</p>" },
  { name: "بازنشانی رمز عبور", type: "forgot_password", subject: "درخواست بازنشانی رمز عبور", body: "<h1>بازنشانی رمز عبور</h1><p>برای تغییر رمز، روی لینک زیر کلیک کنید: {{link}}</p>" },
  { name: "تأیید سفارش", type: "order_confirmation", subject: "سفارش شما با موفقیت ثبت شد — شماره {{orderNumber}}", body: "<h1>سفارش شما ثبت شد</h1><p>شماره سفارش: {{orderNumber}}</p><p>مبلغ: {{total}} تومان</p>" },
  { name: "ارسال فاکتور", type: "invoice", subject: "فاکتور رسمی سفارش {{orderNumber}}", body: "<h1>فاکتور خرید</h1><p>شماره سفارش: {{orderNumber}}</p>" },
];

export default function TemplateListPage() {
  const [templates] = useState(defaultTemplates);
  const [editing, setEditing] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">قالب‌های ایمیل</h1>
          <p className="text-sm text-muted-foreground mt-0.5">ویرایش و مدیریت قالب‌های ایمیل خودکار سیستم</p>
        </div>
        <button className="clay-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
          <Plus className="h-4 w-4" /> قالب جدید
        </button>
      </div>

      <div className="space-y-3">
        {templates.map((t, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="clay-card p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="clay-icon flex h-10 w-10 items-center justify-center bg-primary/10 text-primary"><FileText className="h-4 w-4" /></div>
                <div>
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-[11px] text-muted-foreground">موضوع: {t.subject}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setPreview(preview === t.type ? null : t.type)} className="clay-icon flex h-8 w-8 items-center justify-center bg-muted"><Eye className="h-4 w-4" /></button>
                <button onClick={() => setEditing(editing === t.type ? null : t.type)} className="clay-icon flex h-8 w-8 items-center justify-center bg-muted"><Code className="h-4 w-4" /></button>
              </div>
            </div>
            {editing === t.type && (
              <div className="mt-4">
                <textarea defaultValue={t.body} className="clay-input w-full p-3 text-sm outline-none min-h-[150px] font-mono" placeholder="HTML قالب ایمیل..." />
                <button onClick={() => { toast.success("قالب ذخیره شد."); setEditing(null); }} className="clay-button px-4 py-2 text-sm font-semibold mt-2">ذخیره تغییرات</button>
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
