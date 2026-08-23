import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/**
 * لیست همه چت‌ها برای ادمین (شامل چت‌های مهمان)
 * هر آیتم شامل اطلاعات هویتی مهمان (نام، ایمیل، تلفن، IP) است
 */
export const listAll = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const userIdStr = userId as unknown as string;
    const allMessages = await ctx.db.query("messages").collect();

    // پیام‌های مرتبط با ادمین یا مهمان
    const relevant = allMessages.filter(
      (m) =>
        m.senderId === userIdStr ||
        m.receiverId === userIdStr ||
        m.sessionId?.startsWith("guest-")
    );

    // گروه‌بندی بر اساس chatId
    const chatMap = new Map<string, any[]>();
    for (const msg of relevant) {
      const existing = chatMap.get(msg.chatId) || [];
      existing.push(msg);
      chatMap.set(msg.chatId, existing);
    }

    // ساخت لیست چت‌ها با اطلاعات هویتی
    const result: any[] = [];
    for (const [chatId, msgs] of chatMap) {
      msgs.sort((a, b) => a.createdAt - b.createdAt);
      const lastMsg = msgs[msgs.length - 1];

      // استخراج اطلاعات هویتی مهمان از پیام‌ها
      const guestMessages = msgs.filter(
        (m) => m.sessionId?.startsWith("guest-") || m.senderId.startsWith("guest-")
      );
      const guestInfo = guestMessages[0] || {};

      // شمارش پیام‌های خوانده‌نشده برای ادمین
      const unread = msgs.filter(
        (m) => m.receiverId === userIdStr && !m.isRead
      ).length;

      // آیا مهمان آنلاین است (پیام در ۵ دقیقه اخیر)
      const isOnline = msgs.some(
        (m) =>
          m.senderId.startsWith("guest-") &&
          Date.now() - m.createdAt < 5 * 60 * 1000
      );

      result.push({
        chatId,
        partnerId: guestInfo.senderId || chatId,
        guestName: guestInfo.senderName || "ناشناس",
        guestEmail: guestInfo.senderEmail || "",
        guestPhone: guestInfo.senderPhone || "",
        ipAddress: guestInfo.ipAddress || "",
        lastMessage: lastMsg,
        unread,
        isOnline,
        messageCount: msgs.length,
      });
    }

    // مرتب‌سازی بر اساس آخرین پیام
    result.sort((a, b) => b.lastMessage.createdAt - a.lastMessage.createdAt);
    return result;
  },
});

/**
 * لیست پیام‌ها بر اساس sessionId (چت مهمان)
 * هم برای ویجت مهمان و هم برای نمایش در پنل
 */
export const listBySession = query({
  args: { sessionId: v.string() },
  handler: async (ctx, args) => {
    const sid = args.sessionId;
    // 1) messages whose chatId equals the session
    const byChatId = await ctx.db
      .query("messages")
      .withIndex("by_chatId", (q) => q.eq("chatId", sid))
      .order("asc")
      .collect();
    // 2) messages whose senderId equals the session
    const bySender = await ctx.db
      .query("messages")
      .withIndex("by_sender", (q) => q.eq("senderId", sid))
      .order("asc")
      .collect();
    // 3) messages whose receiverId equals the session (admin replies)
    const byReceiver = await ctx.db
      .query("messages")
      .withIndex("by_receiver", (q) => q.eq("receiverId", sid))
      .order("asc")
      .collect();
    // Merge and deduplicate
    const seen = new Set<string>();
    const all = [...byChatId, ...bySender, ...byReceiver].filter((m) => {
      if (seen.has(m._id)) return false;
      seen.add(m._id);
      return true;
    });
    return all.sort((a, b) => a.createdAt - b.createdAt);
  },
});

/**
 * دریافت پیام‌های یک چت خاص (برای پنل ادمین)
 */
export const getByChat = query({
  args: { chatId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("messages")
      .withIndex("by_chatId", (q) => q.eq("chatId", args.chatId))
      .order("asc")
      .collect();
  },
});

/**
 * دریافت اطلاعات مهمان بر اساس sessionId
 */
export const getGuestInfo = query({
  args: { sessionId: v.string() },
  handler: async (ctx, args) => {
    const msgs = await ctx.db
      .query("messages")
      .withIndex("by_sender", (q) => q.eq("senderId", args.sessionId))
      .order("asc")
      .first();
    if (!msgs) return null;
    return {
      name: msgs.senderName || "ناشناس",
      email: msgs.senderEmail || "",
      phone: msgs.senderPhone || "",
      ip: msgs.ipAddress || "",
      sessionId: args.sessionId,
    };
  },
});

/**
 * ارسال پیام (کاربر لاگین‌شده — ادمین/اپراتور)
 */
export const send = mutation({
  args: {
    receiverId: v.string(),
    body: v.string(),
    chatId: v.optional(v.string()),
    attachments: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    let chatId = args.chatId;
    if (!chatId) {
      if (args.receiverId.startsWith("guest-")) {
        chatId = args.receiverId;
      } else {
        chatId = [userId, args.receiverId].sort().join("-");
      }
    }

    // دریافت نام ادمین
    const adminUser = await ctx.db.get(userId);
    const adminName = adminUser?.name || "اپراتور";

    return await ctx.db.insert("messages", {
      chatId,
      senderId: userId as unknown as string,
      receiverId: args.receiverId,
      body: args.body,
      attachments: args.attachments,
      isRead: false,
      createdAt: Date.now(),
      senderName: adminName,
    });
  },
});

/**
 * ارسال پیام مهمان (بدون احراز هویت)
 * شامل نام، ایمیل، تلفن و IP
 */
export const sendGuest = mutation({
  args: {
    sessionId: v.string(),
    body: v.string(),
    senderName: v.string(),
    senderEmail: v.optional(v.string()),
    senderPhone: v.optional(v.string()),
    ipAddress: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("messages", {
      chatId: args.sessionId,
      senderId: args.sessionId,
      receiverId: "admin",
      body: args.body,
      isRead: false,
      createdAt: Date.now(),
      sessionId: args.sessionId,
      senderName: args.senderName,
      senderEmail: args.senderEmail,
      senderPhone: args.senderPhone,
      ipAddress: args.ipAddress,
    });
  },
});

/**
 * علامت خوانده شدن
 */
export const markRead = mutation({
  args: {
    chatId: v.optional(v.string()),
    messageId: v.optional(v.id("messages")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return;
    const userIdStr = userId as unknown as string;
    if (args.messageId) {
      const msg = await ctx.db.get(args.messageId);
      if (msg && msg.receiverId === userIdStr && !msg.isRead) {
        await ctx.db.patch(msg._id, { isRead: true, readAt: Date.now() });
      }
      return;
    }
    if (args.chatId) {
      const messages = await ctx.db
        .query("messages")
        .withIndex("by_chatId", (q) => q.eq("chatId", args.chatId!))
        .collect();
      for (const msg of messages) {
        if (msg.receiverId === userIdStr && !msg.isRead) {
          await ctx.db.patch(msg._id, { isRead: true, readAt: Date.now() });
        }
      }
    }
  },
});
