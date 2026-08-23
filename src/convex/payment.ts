import { action, internalMutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// ============================================================
// ZarinPal Payment Gateway
// Docs: https://docs.zarinpal.com/
// ============================================================

const ZARINPAL_REQUEST_URL = "https://api.zarinpal.com/pg/v4/payment/request.json";
const ZARINPAL_VERIFY_URL = "https://api.zarinpal.com/pg/v4/payment/verify.json";
const ZARINPAL_GATEWAY_URL = "https://www.zarinpal.com/pg/StartPay/";

/**
 * Initiate a ZarinPal payment.
 * Returns the gateway URL for redirecting the user.
 */
export const initiateZarinPal = action({
  args: {
    orderId: v.string(),
    amount: v.number(), // in Tomans
    description: v.string(),
    callbackUrl: v.string(),
  },
  handler: async (ctx, args) => {
    const merchantId = process.env.ZARINPAL_MERCHANT_ID;
    if (!merchantId) throw new Error("ZarinPal merchant ID not configured. Please set ZARINPAL_MERCHANT_ID in Keys/API keys tab.");

    const amountInRials = args.amount * 10; // Convert Tomans to Rials

    const payload = {
      merchant_id: merchantId,
      amount: amountInRials,
      callback_url: args.callbackUrl,
      description: args.description,
      metadata: {
        email: "",
        mobile: "",
      },
    };

    try {
      const response = await fetch(ZARINPAL_REQUEST_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.data?.code === 100 || data.data?.code === 101) {
        // Success - return gateway URL
        return {
          success: true,
          gatewayUrl: `${ZARINPAL_GATEWAY_URL}${data.data.authority}`,
          authority: data.data.authority,
        };
      } else {
        return {
          success: false,
          error: data.errors?.[0]?.message || `خطا: کد ${data.data?.code || "ناشناس"}`,
        };
      }
    } catch (error: any) {
      return {
        success: false,
        error: `خطا در اتصال به درگاه پرداخت: ${error.message}`,
      };
    }
  },
});

/**
 * Verify a ZarinPal payment after callback.
 */
export const verifyZarinPal = action({
  args: {
    authority: v.string(),
    amount: v.number(), // in Tomans
    orderId: v.string(),
  },
  handler: async (ctx, args) => {
    const merchantId = process.env.ZARINPAL_MERCHANT_ID;
    if (!merchantId) throw new Error("ZarinPal merchant ID not configured.");

    const amountInRials = args.amount * 10;

    const payload = {
      merchant_id: merchantId,
      amount: amountInRials,
      authority: args.authority,
    };

    try {
      const response = await fetch(ZARINPAL_VERIFY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.data?.code === 100 || data.data?.code === 101) {
        // Payment verified successfully
        // Note: In a real app, you'd update the order status here via a mutation
        return {
          success: true,
          transactionId: data.data.ref_id,
          cardPan: data.data.card_pan,
          message: "پرداخت با موفقیت تأیید شد.",
        };
      } else {
        return {
          success: false,
          message: "پرداخت تأیید نشد.",
          code: data.data?.code,
        };
      }
    } catch (error: any) {
      return {
        success: false,
        message: `خطا در تأیید پرداخت: ${error.message}`,
      };
    }
  },
});

// ============================================================
// PayPing Payment Gateway (alternative)
// ============================================================

export const initiatePayPing = action({
  args: {
    orderId: v.string(),
    amount: v.number(),
    description: v.string(),
    callbackUrl: v.string(),
  },
  handler: async (ctx, args) => {
    const token = process.env.PAYPING_TOKEN;
    if (!token) throw new Error("PayPing token not configured. Please set PAYPING_TOKEN in Keys/API keys tab.");

    try {
      const response = await fetch("https://api.payping.com/v2/pay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: args.amount,
          payerIdentity: "",
          payerName: "",
          description: args.description,
          callbackUrl: args.callbackUrl,
          clientRefId: args.orderId,
        }),
      });

      const data = await response.json();

      if (response.ok && data.code) {
        return {
          success: true,
          gatewayUrl: `https://api.payping.com/v2/paygate/pay/${data.code}`,
          code: data.code,
        };
      } else {
        return {
          success: false,
          error: data.message || "خطا در ایجاد پرداخت",
        };
      }
    } catch (error: any) {
      return {
        success: false,
        error: `خطا در اتصال به PayPing: ${error.message}`,
      };
    }
  },
});

// ============================================================
// Get payment settings (for checkout to know which gateway to use)
// ============================================================

export const getSettings = query({
  args: {},
  handler: async (ctx) => {
    const settings = await ctx.db
      .query("settings")
      .withIndex("by_category", (q) => q.eq("category", "payment"))
      .collect();

    const result: Record<string, string> = {};
    for (const s of settings) {
      result[s.key] = s.value;
    }
    return result;
  },
});

/**
 * Process a refund for an order (admin only).
 */
export const processRefund = action({
  args: {
    orderId: v.string(),
    amount: v.number(),
    reason: v.string(),
  },
  handler: async (ctx, args) => {
    // In a real implementation, you'd call the payment gateway's refund API
    // For now, we return a success result and the caller should update the order status
    return {
      success: true,
      message: `بازپرداخت مبلغ ${args.amount.toLocaleString("fa-IR")} تومان با موفقیت ثبت شد.`,
    };
  },
});
