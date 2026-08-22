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
              <Store className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold">Clay Commerce</span>
            </div>
            <p className="text-sm text-muted-foreground leading-6">
              فروشگاه اینترنتی جامع با بهترین محصولات و خدمات
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">لینک‌های سریع</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/products" className="hover:text-primary transition-colors">محصولات</Link></li>
              <li><Link to="/auth" className="hover:text-primary transition-colors">ورود / ثبت‌نام</Link></li>
              <li><Link to="/dashboard" className="hover:text-primary transition-colors">پنل کاربری</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold mb-4">پشتیبانی</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>سوالات متداول</li>
              <li>شرایط و قوانین</li>
              <li>حریم خصوصی</li>
              <li>شرایط مرجوعی</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-4">تماس با ما</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4" /> ۰۲۱-۱۲۳۴۵۶۷۸
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4" /> info@claycommerce.com
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4" /> تهران، خیابان ولیعصر
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-8 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© ۱۴۰۵ Clay Commerce. تمامی حقوق محفوظ است.</p>
          <div className="flex items-center gap-4">
            <span className="clay-badge px-3 py-1 text-xs bg-primary/10">نماد اعتماد</span>
            <span className="clay-badge px-3 py-1 text-xs bg-primary/10">ساماندهی</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
