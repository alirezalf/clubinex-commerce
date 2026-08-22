import { Store, Mail, Phone, MapPin } from "lucide-react";
import { Link } from "react-router";

export function LandingFooter() {
  return (
    <footer className="bg-muted/50 border-t py-12 px-4">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Store className="h-5 w-5 text-primary" />
              <span className="text-base font-bold tracking-tight">Clubinex Commerce</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              فروشگاه آنلاین هوشمند؛ خریدی ساده، سریع و لذت‌بخش برای همه.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-sm mb-4">دسترسی سریع</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li><Link to="/products" className="hover:text-primary transition-colors">فروشگاه</Link></li>
              <li><Link to="/auth" className="hover:text-primary transition-colors">ورود / ثبت‌نام</Link></li>
              <li><Link to="/dashboard" className="hover:text-primary transition-colors">پنل کاربری</Link></li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h3 className="font-semibold text-sm mb-4">قانونی و پشتیبانی</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>شرایط استفاده</li>
              <li>حریم خصوصی</li>
              <li>شرایط مرجوعی کالا</li>
              <li>سؤالات متداول</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-sm mb-4">تماس با ما</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0" /> ۰۲۱-۱۲۳۴۵۶۷۸
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0" /> support@clubinex.com
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0" /> تهران، خیابان ولیعصر
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-8 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© ۱۴۰۵ Clubinex Commerce. تمامی حقوق محفوظ است.</p>
          <div className="flex items-center gap-3">
            <span className="clay-badge px-3 py-1 bg-primary/10">نماد اعتماد الکترونیکی</span>
            <span className="clay-badge px-3 py-1 bg-primary/10">ساماندهی</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
