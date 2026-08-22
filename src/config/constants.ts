export const APP_NAME = "Clay Commerce";
export const APP_DESCRIPTION = "فروشگاه اینترنتی جامع";

export const ROLES = {
  ADMIN: "admin",
  MANAGER: "manager",
  OPERATOR: "operator",
  USER: "user",
  MEMBER: "member",
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];

export const ORDER_STATUSES = [
  { value: "pending", label: "در انتظار", labelEn: "Pending", color: "text-yellow-600" },
  { value: "paid", label: "پرداخت شده", labelEn: "Paid", color: "text-blue-600" },
  { value: "processing", label: "در حال پردازش", labelEn: "Processing", color: "text-purple-600" },
  { value: "shipped", label: "ارسال شده", labelEn: "Shipped", color: "text-indigo-600" },
  { value: "delivered", label: "تحویل شده", labelEn: "Delivered", color: "text-green-600" },
  { value: "cancelled", label: "لغو شده", labelEn: "Cancelled", color: "text-red-600" },
] as const;

export const PAYMENT_STATUSES = [
  { value: "pending", label: "در انتظار پرداخت" },
  { value: "paid", label: "پرداخت شده" },
  { value: "failed", label: "ناموفق" },
  { value: "refunded", label: "بازگشت وجه" },
] as const;

export const TICKET_CATEGORIES = [
  { value: "technical", label: "فنی" },
  { value: "financial", label: "مالی" },
  { value: "product", label: "محصولات" },
  { value: "general", label: "عمومی" },
] as const;

export const TICKET_PRIORITIES = [
  { value: "low", label: "کم", color: "text-gray-500" },
  { value: "medium", label: "متوسط", color: "text-yellow-500" },
  { value: "high", label: "بالا", color: "text-orange-500" },
  { value: "critical", label: "بحرانی", color: "text-red-500" },
] as const;

export const TICKET_STATUSES = [
  { value: "open", label: "باز", color: "text-blue-500" },
  { value: "in_progress", label: "در حال بررسی", color: "text-yellow-500" },
  { value: "answered", label: "پاسخ داده شده", color: "text-green-500" },
  { value: "closed", label: "بسته شده", color: "text-gray-500" },
] as const;

export const SHIPPING_TYPES = [
  { value: "pickup", label: "حضوری" },
  { value: "post", label: "پست" },
  { value: "courier", label: "پیک" },
  { value: "express", label: "اکسپرس" },
] as const;
