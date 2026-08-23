import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const sent = await ctx.db.query("messages").withIndex("by_sender", (q) => q.eq("senderId", userId)).collect();
    const received = await ctx.db.query("messages").withIndex("by_receiver", (q) => q.eq("receiverId", userId)).collect();
    return [...sent, ...received].sort((a, b) => a.createdAt - b.createdAt);
  },
});

export const getByChat = query({
  args: { chatId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db.query("messages").withIndex("by_chatId", (q) => q.eq("chatId", args.chatId)).order("asc").collect();
  },
});

export const getMyChats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const sent = await ctx.db.query("messages").withIndex("by_sender", (q) => q.eq("senderId", userId)).collect();
    const received = await ctx.db.query("messages").withIndex("by_receiver", (q) => q.eq("receiverId", userId)).collect();
    const all = [...sent, ...received];
    const chatMap = new Map<string, any>();
    for (const msg of all) {
      const existing = chatMap.get(msg.chatId);
      if (!existing || msg.createdAt > existing.createdAt) chatMap.set(msg.chatId, msg);
    }
    return Array.from(chatMap.values()).sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const send = mutation({
  args: { receiverId: v.id("users"), body: v.string(), chatId: v.optional(v.string()), attachments: v.optional(v.array(v.string())) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const chatId = args.chatId || [userId, args.receiverId].sort().join("-");
    return await ctx.db.insert("messages", { chatId, senderId: userId, receiverId: args.receiverId, body: args.body, attachments: args.attachments, isRead: false, createdAt: Date.now() });
  },
});

export const markRead = mutation({
  args: { chatId: v.optional(v.string()), messageId: v.optional(v.id("messages")) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return;
    if (args.messageId) {
      const msg = await ctx.db.get(args.messageId);
      if (msg && msg.receiverId === userId && !msg.isRead) {
        await ctx.db.patch(msg._id, { isRead: true, readAt: Date.now() });
      }
      return;
    }
    if (args.chatId) {
      const messages = await ctx.db.query("messages").withIndex("by_chatId", (q) => q.eq("chatId", args.chatId!)).collect();
      for (const msg of messages) {
        if (msg.receiverId === userId && !msg.isRead) {
          await ctx.db.patch(msg._id, { isRead: true, readAt: Date.now() });
        }
      }
    }
  },
});
