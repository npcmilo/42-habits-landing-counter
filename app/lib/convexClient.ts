import { ConvexHttpClient } from "convex/browser";

const convexUrl = (import.meta.env.VITE_CONVEX_URL ?? "").trim();

export const convex = new ConvexHttpClient(convexUrl);

export async function getWaitlistCount(queryName = "waitlist:getCount"): Promise<number> {
  try {
    // If your query is named differently, pass it via prop
    const result = await convex.query(queryName as any, {});
    if (typeof result === "number") return result;
    if (result && typeof result.count === "number") return result.count;
    return Number(result ?? 0) || 0;
  } catch (err) {
    console.error("Failed to fetch waitlist count", err);
    return 0;
  }
}
