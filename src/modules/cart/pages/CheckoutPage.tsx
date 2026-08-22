import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Check, MapPin, Truck, CreditCard, Package } from "lucide-react";

const steps = ["اطلاعات", "ارسال", "پرداخت"];

export default function CheckoutPage() {
  const cart = useQuery(api.cart.getCart);
  const shippingMethods = useQuery(api.shipping.listActive);
  const { user } = useAuth();
  const createOrder = useMutation(api.orders.create);
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [address, setAddress] = useState(user?.address || "");
  const [postalCode, setPostalCode] = useState(user?.postalCode || "");
  const [selectedShipping, setSelectedShipping] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState("online");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!cart || cart.length === 0) {
    navigate("/dashboard/cart");
    return null;
  }

  const subtotal = cart.reduce((sum, item) => {
    const price = item.product?.salePrice ?? item.product?.price ?? 0;
    return sum + price * item.quantity;
  }, 0);
  const tax = Math.round(subtotal * 0.09);
  const shippingCost = shippingMethods?.find((s) => s._id === selectedShipping)?.cost ?? 0;
  const total = subtotal + tax + shippingCost;

  const handleSubmit = async () => {
    if (!address || !postalCode) {
      toast.error("لطفاً آدرس و کد پستی را وارد کنید");
      return;
    }
    if (!selectedShipping) {
      toast.error("لطفاً روش ارسال را انتخاب کنید");
      return;
    }

    setIsSubmitting(true);
    try {
      const items = cart
        .filter((item) => item.product !== null)
        .map((item) => ({
          productId: item.product!._id,
          name: item.product!.name,
          quantity: item.quantity,
          price: item.product!.salePrice ?? item.product!.price,
          total: (item.product!.salePrice ?? item.product!.price) * item.quantity,
        }));

      await createOrder({
        items,
        subtotal,
        tax,
        shippingCost,
        discount: 0,
        total,
        paymentMethod,
        shippingMethod: selectedShipping,
        address,
        postalCode,
        notes: notes || undefined,
      });

      toast.success("سفارش با موفقیت ثبت شد");
      navigate("/dashboard/orders");
    } catch (error) {
      toast.error("خطا در ثبت سفارش");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">تکمیل خرید</h1>

      {/* Steps */}
      <div className="clay-card p-4 flex items-center justify-center gap-4">
        {steps.map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`clay-icon flex h-8 w-8 items-center justify-center text-sm font-bold ${
              i <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}>
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span className={`text-sm ${i <= step ? "font-semibold" : "text-muted-foreground"}`}>{s}</span>
            {i < steps.length - 1 && <div className="w-8 h-px bg-border" />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2">
          {step === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="clay-card p-6 space-y-4">
              <h3 className="font-semibold flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" /> آدرس ارسال</h3>
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">آدرس کامل</label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="clay-input w-full p-3 text-sm outline-none min-h-[80px]"
                  placeholder="آدرس کامل خود را وارد کنید..."
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">کد پستی</label>
                <input
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="clay-input w-full p-3 text-sm outline-none"
                  placeholder="کد پستی ۱۰ رقمی"
                  maxLength={10}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">یادداشت (اختیاری)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="clay-input w-full p-3 text-sm outline-none min-h-[60px]"
                  placeholder="توضیحات سفارش..."
                />
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="clay-card p-6 space-y-4">
              <h3 className="font-semibold flex items-center gap-2"><Truck className="h-5 w-5 text-primary" /> روش ارسال</h3>
              {shippingMethods && shippingMethods.length > 0 ? (
                <div className="space-y-2">
                  {shippingMethods.map((method) => (
                    <button
                      key={method._id}
                      onClick={() => setSelectedShipping(method._id)}
                      className={`clay-surface w-full p-4 flex items-center justify-between text-right transition-all ${
                        selectedShipping === method._id ? "ring-2 ring-primary" : ""
                      }`}
                    >
                      <div>
                        <p className="font-semibold text-sm">{method.nameFa}</p>
                        <p className="text-xs text-muted-foreground">{method.name}</p>
                      </div>
                      <span className="text-sm font-bold text-primary">{method.cost.toLocaleString("fa-IR")} ت</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">روش ارسالی تعریف نشده</p>
              )}
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="clay-card p-6 space-y-4">
              <h3 className="font-semibold flex items-center gap-2"><CreditCard className="h-5 w-5 text-primary" /> پرداخت</h3>
              <div className="clay-surface p-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="radio" name="payment" value="online" checked={paymentMethod === "online"} onChange={(e) => setPaymentMethod(e.target.value)} className="accent-primary" />
                  <span className="text-sm font-medium">پرداخت آنلاین (درگاه بانکی)</span>
                </label>
              </div>
              <div className="clay-surface p-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="radio" name="payment" value="cash_on_delivery" checked={paymentMethod === "cash_on_delivery"} onChange={(e) => setPaymentMethod(e.target.value)} className="accent-primary" />
                  <span className="text-sm font-medium">پرداخت در محل (نقدی)</span>
                </label>
              </div>
            </motion.div>
          )}

          {/* Navigation */}
          <div className="flex gap-3 mt-4">
            {step > 0 && (
              <button onClick={() => setStep(step - 1)} className="clay-button px-6 py-3 text-sm font-semibold bg-muted text-foreground hover:bg-muted/80">
                مرحله قبل
              </button>
            )}
            {step < steps.length - 1 ? (
              <button onClick={() => setStep(step + 1)} className="clay-button px-6 py-3 text-sm font-semibold flex-1">
                مرحله بعد
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="clay-button px-6 py-3 text-sm font-semibold flex-1"
              >
                {isSubmitting ? "در حال ثبت..." : "ثبت سفارش"}
              </button>
            )}
          </div>
        </div>

        {/* Summary */}
        <div className="clay-card p-6 h-fit sticky top-24">
          <h3 className="font-semibold mb-4">خلاصه سفارش</h3>
          <div className="space-y-3">
            {cart.map((item) => {
              if (!item.product) return null;
              return (
                <div key={item._id} className="flex items-center gap-3 text-sm">
                  <div className="clay-icon h-10 w-10 shrink-0 flex items-center justify-center bg-muted text-lg">📦</div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate">{item.product.name}</p>
                    <p className="text-xs text-muted-foreground">×{item.quantity}</p>
                  </div>
                  <span className="font-medium">{((item.product.salePrice ?? item.product.price) * item.quantity).toLocaleString("fa-IR")} ت</span>
                </div>
              );
            })}
          </div>
          <div className="border-t mt-4 pt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">جمع</span><span>{subtotal.toLocaleString("fa-IR")} ت</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">مالیات</span><span>{tax.toLocaleString("fa-IR")} ت</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">ارسال</span><span>{shippingCost.toLocaleString("fa-IR")} ت</span></div>
            <div className="flex justify-between font-bold text-primary text-lg border-t pt-2">
              <span>کل</span><span>{total.toLocaleString("fa-IR")} ت</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
