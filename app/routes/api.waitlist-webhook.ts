import type { ActionFunctionArgs } from "@remix-run/node";
import crypto from "node:crypto";

export async function action({ request }: ActionFunctionArgs) {
  const secret = process.env.WEBHOOK_SECRET;
  if (!secret) {
    return new Response("Missing secret", { status: 500 });
  }

  const raw = await request.text();
  const sig = request.headers.get("x-signature") ?? "";
  const computed = crypto.createHmac("sha256", secret).update(raw).digest("hex");
  if (!timingSafeEqual(sig, computed)) {
    return new Response("Invalid signature", { status: 401 });
  }

  // You can parse and log the event if desired
  try {
    const json = JSON.parse(raw);
    console.log("waitlist webhook:", json?.type ?? "event");
  } catch {}

  // No state change needed; clients get live updates from Convex queries
  return new Response("ok", { status: 200 });
}

function timingSafeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}
