import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { ShoppingCart, Trash2, ArrowLeft, ArrowRight, Check, CreditCard } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { JalaliDatePicker } from "@/modules/shared/ui/JalaliDatePicker";



type Step = "cart" | "info" | "payment" | "result";

export default function CheckoutPage() {
  const cart = useQuery(api.cart.getCart);
  const cartTotal = useQuery(api.cart.getCartTotal);
  const updateQuantity = useMutation(api.cart.updateQuantity);
  const removeItem = useMutation(api.cart.removeItem);
  const createOrder = useMutation(api.orders.create);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>("info");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("online");
  const [shippingMethod, setShippingMethod] = useState("");
  const [notes, setNotes] = useState("");
  const [orderResult, setOrderResult] = useState<{ orderId: string; orderNumber: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [discountCode, setDiscountCode] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountError, setDiscountError] = useState("");
  const [discountApplied, setDiscountApplied] = useState(false);
  const [receiveSms, setReceiveSms] = useState(true);
  const validateDiscount = useMutation(api.giftCards.validate);

  if (!user) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">تسویه حساب</h1>
        <div className="clay-card p-12 text-center">
          <p className="text-muted-foreground mb-4">برای ادامه خرید لطفاً وارد حساب شوید.</p>
          <Link to={`/auth?returnTo=${encodeURIComponent("/dashboard/checkout")}`} className="clay-button inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold">
            <ArrowRight className="h-4 w-4" /> ورود به حساب
          </Link>
        </div>
      </div>
    );
  }

  if (!cart || cart.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">تسویه حساب</h1>
        <div className="clay-card p-12 text-center">
          <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
          <p className="text-muted-foreground mb-4">سبد خرید شما خالی است.</p>
          <Link to="/products" className="clay-button inline-flex items-center gap-2 px-6 py-3 text-sm">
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

  const shippingMethods = useQuery(api.shipping.listActive);
  const shippingCost = shippingMethods?.find((s: any) => s._id === shippingMethod)?.cost || 0;
  const freeShippingMin = shippingMethods?.find((s: any) => s._id === shippingMethod)?.freeShippingMinAmount || 500000;
  const freeShippingThreshold = freeShippingMin;
  const actualShipping = subtotal >= freeShippingThreshold ? 0 : shippingCost;
  const tax = Math.round(subtotal * 0.09);
  const total = subtotal + tax + actualShipping - discountAmount;

  const handleOrderSubmit = async () => {
    if (!address.trim()) { toast.error("آدرس ارسال الزامی است."); return; }
    if (!agreedToTerms) { toast.error("لطفاً قوانین و مقررات را بپذیرید."); return; }
    if (!cart || cart.length === 0) { toast.error("سبد خرید خالی است."); return; }

    setIsProcessing(true);
    try {
      const orderItems = cart.filter((item) => item.product).map((item) => ({
        productId: item.productId,
        name: item.product!.name,
        quantity: item.quantity,
        price: item.product!.salePrice ?? item.product!.price,
        total: (item.product!.salePrice ?? item.product!.price) * item.quantity,
      }));

      const orderId = await createOrder({
        items: orderItems,
        subtotal,
        tax,
        shippingCost: actualShipping,
        discount: discountAmount,
        total: total,
        paymentMethod,
        shippingMethod,
        address,
        postalCode,
        notes: notes || undefined,
      });

      setOrderResult({ orderId: orderId as string, orderNumber: `ORD-${Date.now()}` });
      setStep("result");
      if (paymentMethod === "cod") {
        toast.success("سفارش شما با موفقیت ثبت شد.");
      } else {
        toast.success("سفارش ثبت شد. در حال انتقال به درگاه پرداخت...");
      }
    } catch (error: any) {
      toast.error(error.message || "خطا در ثبت سفارش.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link to="/dashboard" className="hover:text-primary">داشبورد</Link><span>/</span>
        <Link to="/dashboard/cart" className="hover:text-primary">سبد خرید</Link><span>/</span>
        <span className="text-foreground font-medium">تسویه حساب</span>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-2 text-xs">
        {[
          { id: "cart", label: "سبد خرید" },
          { id: "info", label: "اطلاعات" },
          { id: "payment", label: "پرداخت" },
          { id: "result", label: "نتیجه" },
        ].map((s, i) => (
          <div key={s.id} className="flex items-center gap-2">
            <div className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold ${
              step === s.id ? "bg-primary text-primary-foreground" :
              ["cart", "info", "payment", "result"].indexOf(step) > i ? "bg-emerald-500 text-white" :
              "bg-muted text-muted-foreground"
            }`}>
              {["cart", "info", "payment", "result"].indexOf(step) > i ? <Check className="h-3 w-3" /> : i + 1}
            </div>
            <span className={`hidden sm:inline ${step === s.id ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{s.label}</span>
            {i < 3 && <div className="w-6 h-px bg-border" />}
          </div>
        ))}
      </div>

      <h1 className="text-2xl font-bold tracking-tight">تسویه حساب</h1>

      {step === "result" && orderResult ? (
        <div className="clay-card p-12 text-center space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mx-auto">
            <Check className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold">سفارش شما ثبت شد!</h2>
          <p className="text-sm text-muted-foreground">
            شماره سفارش: <span className="font-mono font-bold">{orderResult.orderNumber}</span>
          </p>
          {paymentMethod === "online" ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">در حال انتقال به درگاه پرداخت...</p>
              <button onClick={() => setStep("info")} className="clay-button px-6 py-2 text-sm">پرداخت آزمایشی</button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">پرداخت در محل تحویل انجام می‌شود.</p>
          )}
          <div className="flex gap-3 justify-center pt-4">
            <Link to="/dashboard/orders" className="clay-button px-6 py-2 text-sm">مشاهده سفارشات</Link>
            <Link to="/products" className="clay-button px-6 py-2 text-sm bg-muted text-foreground">ادامه خرید</Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left side - Form */}
          <div className="lg:col-span-2 space-y-4">
            {/* Address */}
            <div className="clay-card p-6 space-y-4">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">1</span>
                آدرس ارسال
              </h3>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="آدرس کامل پستی..."
                className="clay-input w-full p-3 text-sm outline-none min-h-[80px]"
                rows={3}
              />
              <input
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="کد پستی ۱۰ رقمی"
                className="clay-input w-full p-3 text-sm outline-none max-w-xs"
                dir="ltr"
              />
            </div>

            {/* Shipping */}
            <div className="clay-card p-6 space-y-4">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">2</span>
                روش ارسال
                {subtotal >= freeShippingThreshold && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">ارسال رایگان!</span>
                )}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(!shippingMethods || shippingMethods.length === 0) ? (
                  <p className="text-xs text-muted-foreground col-span-3">روش ارسالی تعریف نشده است.</p>
                ) : shippingMethods.map((opt: any) => (
                  <button
                    key={opt._id}
                    onClick={() => setShippingMethod(opt._id)}
                    className={`p-4 rounded-xl border-2 text-center transition-all ${
                      shippingMethod === opt._id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/30"
                    }`}
                  >
                    <p className="text-sm font-medium">{opt.nameFa || opt.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {subtotal >= (opt.freeShippingMinAmount || freeShippingThreshold) ? (
                        <span className="text-emerald-600 font-semibold">رایگان</span>
                      ) : (
                        `${opt.cost.toLocaleString("fa-IR")} تومان`
                      )}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Method */}
            <div className="clay-card p-6 space-y-4">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">3</span>
                روش پرداخت
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => setPaymentMethod("online")}
                  className={`p-4 rounded-xl border-2 text-center transition-all flex items-center gap-3 ${
                    paymentMethod === "online" ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                  }`}
                >
                  <CreditCard className="h-5 w-5 text-primary" />
                  <div className="text-right">
                    <p className="text-sm font-medium">پرداخت آنلاین</p>
                    <p className="text-[11px] text-muted-foreground">از طریق درگاه بانکی</p>
                  </div>
                </button>
                <button
                  onClick={() => setPaymentMethod("cod")}
                  className={`p-4 rounded-xl border-2 text-center transition-all flex items-center gap-3 ${
                    paymentMethod === "cod" ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                  }`}
                >
                  <span className="text-xl">💰</span>
                  <div className="text-right">
                    <p className="text-sm font-medium">پرداخت در محل</p>
                    <p className="text-[11px] text-muted-foreground">هنگام تحویل کالا</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Notes */}              <div className="clay-card p-6 space-y-3">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">4</span>
                اعلانات
              </h3>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={receiveSms} onChange={(e) => setReceiveSms(e.target.checked)} className="accent-primary" />
                <span className="text-xs text-muted-foreground">ارسال پیامک اطلاع‌رسانی وضعیت سفارش</span>
              </label>
            </div>

            <div className="clay-card p-6">
              <label className="text-xs text-muted-foreground mb-1.5 block">یادداشت سفارش (اختیاری)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="توضیحات اضافی برای سفارش..."
                className="clay-input w-full p-3 text-sm outline-none min-h-[60px]"
                rows={2}
              />
            </div>
          </div>

          {/* Right side - Order Summary */}
          <div className="space-y-4">
            <div className="clay-card p-6 h-fit sticky top-24 space-y-4">
              <h3 className="font-semibold text-sm">خلاصه سفارش</h3>
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {cart.map((item) => {
                  if (!item.product) return null;
                  const price = item.product.salePrice ?? item.product.price;
                  return (
                    <div key={item._id} className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-xl bg-muted/50 overflow-hidden shrink-0">
                        {item.product.images?.[0] ? (
                          <img src={item.product.images[0]} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full flex items-center justify-center text-lg">📦</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate">{item.product.name}</p>
                        <p className="text-[10px] text-muted-foreground">{item.quantity} × {price.toLocaleString("fa-IR")} ت</p>
                      </div>
                      <span className="text-xs font-bold shrink-0">{(price * item.quantity).toLocaleString("fa-IR")} ت</span>
                    </div>
                  );
                })}
              </div>

              {/* Discount Code */}
              <div className="flex gap-2">
                <input
                  value={discountCode}
                  onChange={(e) => { setDiscountCode(e.target.value); setDiscountError(""); }}
                  placeholder="کد تخفیف"
                  className="clay-input flex-1 p-2.5 text-xs outline-none font-mono"
                />
                <button
                  onClick={async () => {
                    if (!discountCode.trim()) return;
                    try {
                      const res = await validateDiscount({ code: discountCode, orderAmount: subtotal });
                      setDiscountAmount(res.discountAmount);
                      setDiscountApplied(true);
                      setDiscountError("");
                      toast.success(`کد تخفیف «${res.code}» اعمال شد!`);
                    } catch (err: any) {
                      setDiscountAmount(0);
                      setDiscountApplied(false);
                      setDiscountError(err.message || "خطا در اعتبارسنجی کد");
                    }
                  }}
                  className="clay-button px-3 py-2 text-xs bg-muted text-foreground"
                >اعمال</button>
              </div>
              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-xs text-emerald-600 bg-emerald-50 p-2 rounded-lg">
                  <span>✓ کد تخفیف اعمال شد</span>
                  <span className="font-bold">-{discountAmount.toLocaleString("fa-IR")} تومان</span>
                </div>
              )}
              {discountError && <p className="text-[11px] text-red-500">{discountError}</p>}

              <div className="border-t pt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground text-xs">جمع کل</span>
                  <span className="text-xs">{subtotal.toLocaleString("fa-IR")} تومان</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground text-xs">مالیات (۹٪)</span>
                  <span className="text-xs">{tax.toLocaleString("fa-IR")} تومان</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground text-xs">هزینه ارسال</span>
                  <span className="text-xs">
                    {subtotal >= freeShippingThreshold ? (
                      <span className="text-emerald-600 font-semibold">رایگان</span>
                    ) : (
                      `${actualShipping.toLocaleString("fa-IR")} تومان`
                    )}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span className="text-xs">تخفیف</span>
                    <span className="text-xs font-bold">-{discountAmount.toLocaleString("fa-IR")} تومان</span>
                  </div>
                )}
                <div className="flex justify-between font-bold border-t pt-2">
                  <span className="text-sm">مبلغ نهایی</span>
                  <span className="text-primary text-lg">{total.toLocaleString("fa-IR")} تومان</span>
                </div>
              </div>

              {/* Terms */}
              <label className="flex items-start gap-2 cursor-pointer p-3 bg-muted/30 rounded-xl">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="accent-primary mt-0.5"
                />
                <span className="text-[11px] text-muted-foreground leading-relaxed">
                  قوانین و مقررات فروشگاه و <Link to="/legal/return" className="text-primary underline">شرایط مرجوعی کالا</Link> را مطالعه کرده و می‌پذیرم.
                </span>
              </label>

              <button
                onClick={handleOrderSubmit}
                disabled={isProcessing || !agreedToTerms}
                className="clay-button w-full py-3 text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <div className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" />
                    {paymentMethod === "cod" ? "ثبت سفارش" : "پرداخت و ثبت سفارش"}
                  </>
                )}
              </button>

              <Link to="/dashboard/cart" className="clay-button w-full flex items-center justify-center gap-2 py-2 text-xs bg-muted text-foreground">
                <ArrowLeft className="h-3.5 w-3.5" /> بازگشت به سبد خرید
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
