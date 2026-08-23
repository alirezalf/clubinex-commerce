import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/** لیست همه پیام‌ها برای ادمین (شامل پیام‌های مهمان) */
export const listAll = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const userIdStr = userId as unknown as string;
    const allMessages = await ctx.db.query("messages").collect();
    // Show messages where user is sender/receiver, OR guest messages (sessionId starts with "guest-")
    return allMessages
      .filter((m) => m.senderId === userIdStr || m.receiverId === userIdStr || m.sessionId?.startsWith("guest-"))
      .sort((a, b) => a.createdAt - b.createdAt);
  },
});

/** لیست پیام‌ها بر اساس sessionId (چت مهمان) */
export const listBySession = query({
  args: { sessionId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("messages")
      .filter((q) => q.eq(q.field("sessionId"), args.sessionId))
      .order("asc")
      .collect();
  },
});

/** لیست پیام‌ها بر اساس chatId */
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

/** چت‌های من */
export const getMyChats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const userIdStr = userId as unknown as string;
    const all = await ctx.db.query("messages").collect();
    const myMessages = all.filter(
      (m) => m.senderId === userIdStr || m.receiverId === userIdStr
    );
    const chatMap = new Map<string, any>();
    for (const msg of myMessages) {
      const existing = chatMap.get(msg.chatId);
      if (!existing || msg.createdAt > existing.createdAt) chatMap.set(msg.chatId, msg);
    }
    return Array.from(chatMap.values()).sort((a, b) => b.createdAt - a.createdAt);
  },
});

/** ارسال پیام (کاربر لاگین‌شده) */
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
    const chatId = args.chatId || [userId, args.receiverId].sort().join("-");
    return await ctx.db.insert("messages", {
      chatId,
      senderId: userId as unknown as string,
      receiverId: args.receiverId,
      body: args.body,
      attachments: args.attachments,
      isRead: false,
      createdAt: Date.now(),
    });
  },
});

/** ارسال پیام مهمان (بدون احراز هویت) */
export const sendGuest = mutation({
  args: {
    sessionId: v.string(),
    body: v.string(),
    senderName: v.string(),
    senderEmail: v.optional(v.string()),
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
    });
  },
});

/** علامت خوانده شدن */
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
