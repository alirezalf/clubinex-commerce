import { useState } from "react";
import { toast } from "sonner";
import { FileText, Plus, Eye } from "lucide-react";

const defaultTemplates = [
  { name: "خوش‌آمدگویی", type: "welcome", subject: "به Clubinex خوش آمدید!", body: "سلام {{name}}! از پیوستن شما خوشحالیم." },
  { name: "بازنشانی رمز", type: "reset_password", subject: "بازنشانی رمز عبور", body: "برای تغییر رمز روی لینک کلیک کنید: {{link}}" },
  { name: "تأیید سفارش", type: "order_confirmation", subject: "سفارش ثبت شد", body: "شماره سفارش: {{orderNumber}} — مبلغ: {{total}} تومان" },
  { name: "فاکتور", type: "invoice", subject: "فاکتور سفارش {{orderNumber}}", body: "فاکتور رسمی سفارش شما آماده است." },
];

export default function TemplateListPage() {
  const [templates] = useState(defaultTemplates);
  const [preview, setPreview] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">قالب‌های پیامکی</h1>
        <p className="text-sm text-muted-foreground mt-0.5">مدیریت قالب‌های ایمیل و پیامک</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {templates.map((t) => (
          <div key={t.type} className="clay-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                <span className="font-semibold text-sm">{t.name}</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{t.type}</span>
            </div>
            <p className="text-xs text-muted-foreground">موضوع: {t.subject}</p>
            <div className="flex gap-2">
              <button onClick={() => setPreview(preview === t.type ? null : t.type)} className="clay-button px-3 py-1.5 text-xs flex items-center gap-1">
                <Eye className="h-3 w-3" /> پیش‌نمایش
              </button>
              <button className="clay-button px-3 py-1.5 text-xs bg-muted text-foreground">ویرایش</button>
            </div>
            {preview === t.type && (
              <div className="clay-surface p-3 rounded-lg text-xs text-muted-foreground">{t.body}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
