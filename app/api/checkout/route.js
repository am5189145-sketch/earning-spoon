import Stripe from "stripe";
import { admin } from "@/lib/admin";

const fail = (error, status = 400) => Response.json({ error }, { status });

export async function POST(req) {
  const db = admin();
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  const { data: { user } } = await db.auth.getUser(token);
  if (!token || !user) return fail("Please log in", 401);

  const { gigId, currency } = await req.json();
  if (!["USD", "INR"].includes(currency)) return fail("Bad currency");
  const { data: me } = await db.from("profiles").select("role").eq("id", user.id).single();
  if (me?.role !== "client") return fail("Use a client account to hire", 403);
  // Price always comes from the database, never the browser
  const { data: gig } = await db.from("gigs").select("*").eq("id", gigId).eq("is_active", true).single();
  if (!gig) return fail("Gig not available", 404);

  const amount = Math.round(Number(currency === "INR" ? gig.price_inr : gig.price_usd) * 100);
  const meta = { gig_id: gig.id, client_id: user.id, talent_id: gig.talent_id };

  if (currency === "USD") {
    const site = process.env.SITE_URL;
    const session = await new Stripe(process.env.STRIPE_SECRET_KEY).checkout.sessions.create({
      mode: "payment",
      customer_email: user.email,
      line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: amount, product_data: { name: gig.title } } }],
      metadata: meta,
      success_url: `${site}/dashboard/client?paid=1`,
      cancel_url: site,
    });
    return Response.json({ url: session.url });
  }

  const key = process.env.RAZORPAY_KEY_ID;
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${key}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64")}`,
    },
    body: JSON.stringify({ amount, currency, notes: meta }),
  });
  if (!res.ok) return fail("Payment provider error", 502);
  return Response.json({ key, orderId: (await res.json()).id });
}
