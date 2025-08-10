import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getCount = query({
  args: {},
  handler: async (ctx) => {
    const waitlistEntries = await ctx.db.query("waitlist").collect();
    return waitlistEntries.length;
  },
});

export const add = mutation({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("waitlist")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();
    
    if (existing) {
      return { success: false, message: "Email already exists" };
    }
    
    await ctx.db.insert("waitlist", {
      email: args.email,
      createdAt: new Date().toISOString(),
    });
    
    return { success: true };
  },
});