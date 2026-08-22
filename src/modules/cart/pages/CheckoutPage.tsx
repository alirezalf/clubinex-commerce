import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { Search, ShoppingCart, Plus, Minus, Trash2, ArrowLeft } from "lucide-react";

export default function CheckoutPage() {
  const cart = useQuery(api.cart.getCart);
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("online");
  const [shippingMethod, setShippingMethod] = useState("post");
  const [notes, setNotes] = useState("");

  if (!cart || cart.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">تسویه حساب</h1>
        <div className="clay-card p-12 text-center">
          <p className="text-muted-foreground">سبد خرید شما خالی است.</p>
          <Link to="/dashboard/products" className="clay-button inline-flex items-center gap-2 mt-4 px-4 py-2 text-sm">
            مشاهده محصولات
          </Link>
        </div>
      </div>
    );
  }

  const subtotal = cart.reduce((sum, item) => {
    const price = item.product?.salePrice ?? item.product?.price ?? 0;
    return sum + price * item.quantity;
  }, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">تسویه حساب</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="clay-card p-6 space-y-4">
            <h3 className="font-semibold">آدرس ارسال</h3>
            <textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="آدرس کامل..." className="clay-input w-full p-3 text-sm outline-none min-h-[80px]" />
            <input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} placeholder="کد پستی" className="clay-input w-full p-3 text-sm outline-none" />
          </div>
          <div className="clay-card p-6 space-y-4">
            <h3 className="font-semibold">روش ارسال</h3>
            <select value={shippingMethod} onChange={(e) => setShippingMethod(e.target.value)} className="clay-input w-full p-3 text-sm outline-none">
              <option value="post">پست پیشتاز</option>
              <option value="courier">پیک موتوری</option>
              <option value="express">ارسال سریع</option>
            </select>
          </div>
          <div className="clay-card p-6 space-y-4">
            <h3 className="font-semibold">روش پرداخت</h3>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="clay-input w-full p-3 text-sm outline-none">
              <option value="online">پرداخت آنلاین</option>
              <option value="cod">پرداخت در محل</option>
            </select>
          </div>
          <div className="clay-card p-6">
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="یادداشت (اختیاری)..." className="clay-input w-full p-3 text-sm outline-none min-h-[60px]" />
          </div>
        </div>
        <div className="clay-card p-6 h-fit sticky top-24 space-y-4">
          <h3 className="font-semibold">خلاصه سفارش</h3>
          {cart.map((item) => {
            if (!item.product) return null;
            const price = item.product.salePrice ?? item.product.price;
            return (
              <div key={item._id} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{item.product.name} × {item.quantity}</span>
                <span className="font-medium">{(price * item.quantity).toLocaleString("fa-IR")} ت</span>
              </div>
            );
          })}
          <div className="border-t pt-3 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">جمع کل</span><span>{subtotal.toLocaleString("fa-IR")} تومان</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">مالیات (۹٪)</span><span>{Math.round(subtotal * 0.09).toLocaleString("fa-IR")} تومان</span></div>
            <div className="flex justify-between font-semibold border-t pt-2">
              <span>مبلغ نهایی</span>
              <span className="text-primary">{(subtotal + Math.round(subtotal * 0.09)).toLocaleString("fa-IR")} تومان</span>
            </div>
          </div>
          <button className="clay-button w-full py-3 text-sm font-semibold">ثبت سفارش و پرداخت</button>
          <Link to="/dashboard/cart" className="clay-button w-full flex items-center justify-center gap-2 py-2 text-sm bg-muted text-foreground">
            <ArrowLeft className="h-4 w-4" /> بازگشت به سبد
          </Link>
        </div>
      </div>
    </div>
  );
}
