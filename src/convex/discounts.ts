import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("discounts").order("desc").collect();
  },
});

export const getByCode = query({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    const result = await ctx.db
      .query("discounts")
      .withIndex("by_code", (q) => q.eq("code", args.code.toUpperCase()))
      .first();
    if (!result) return null;
    const now = Date.now();
    if (!result.isActive || result.endDate < now) return null;
    if (result.usageLimit && result.usedCount >= result.usageLimit) return null;
    return result;
  },
});

export const create = mutation({
  args: {
    code: v.string(),
    type: v.union(v.literal("percentage"), v.literal("fixed")),
    value: v.number(),
    minOrderAmount: v.optional(v.number()),
    maxDiscount: v.optional(v.number()),
    startDate: v.number(),
    endDate: v.number(),
    usageLimit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const user = await ctx.db.get(userId);
    if (user?.role !== "admin") throw new Error("Unauthorized");

    const existing = await ctx.db
      .query("discounts")
      .withIndex("by_code", (q) => q.eq("code", args.code.toUpperCase()))
      .first();
    if (existing) throw new Error("Discount code already exists");

    return await ctx.db.insert("discounts", {
      ...args,
      code: args.code.toUpperCase(),
      usedCount: 0,
      isActive: true,
      createdAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    discountId: v.id("discounts"),
    code: v.optional(v.string()),
    type: v.optional(v.union(v.literal("percentage"), v.literal("fixed"))),
    value: v.optional(v.number()),
    minOrderAmount: v.optional(v.number()),
    maxDiscount: v.optional(v.number()),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
    usageLimit: v.optional(v.number()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const user = await ctx.db.get(userId);
    if (user?.role !== "admin") throw new Error("Unauthorized");

    const { discountId, ...updates } = args;
    const data: Record<string, any> = {};
    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined) data[key] = value;
    }
    await ctx.db.patch(discountId, data);
  },
});

export const remove = mutation({
  args: { discountId: v.id("discounts") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const user = await ctx.db.get(userId);
    if (user?.role !== "admin") throw new Error("Unauthorized");
    await ctx.db.delete(args.discountId);
  },
});

export const applyDiscount = mutation({
  args: { discountId: v.id("discounts") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.discountId, {
      usedCount: (await ctx.db.get(args.discountId))?.usedCount! + 1,
    });
  },
});
