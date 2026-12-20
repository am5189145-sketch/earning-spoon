import Stripe from "stripe";
import { admin } from "@/lib/admin";

const fail = (error, status = 400) => Response.json({ error }, { status });

const CLIENT_FEE_RATE = 0.05; // 5% client platform & escrow fee
const STUDENT_COMMISSION_RATE = 0.2; // 20% commission from gig work fee

export async function POST(req) {
  const db = admin();

  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  const {
    data: { user },
  } = await db.auth.getUser(token);
  if (!token || !user) return fail("Please log in", 401);

  const { gigId, currency } = await req.json();
  if (!["USD", "INR"].includes(currency)) return fail("Bad currency");

  const { data: me } = await db
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (me?.role !== "client") return fail("Use a client account to hire", 403);

  // Price always comes from the database, never the browser
  const { data: gig } = await db
    .from("gigs")
    .select("*")
    .eq("id", gigId)
    .eq("is_active", true)
    .single();
  if (!gig) return fail("Gig not available", 404);

  const baseUnit = Number(currency === "INR" ? gig.price_inr : gig.price_usd);
  if (!Number.isFinite(baseUnit) || baseUnit <= 0) {
    return fail("Invalid gig price", 400);
  }

  const workFeeMinor = Math.round(baseUnit * 100);
  const clientFeeMinor = Math.round(workFeeMinor * CLIENT_FEE_RATE);
  const totalAmountMinor = workFeeMinor + clientFeeMinor;

  const studentCommissionMinor = Math.round(workFeeMinor * STUDENT_COMMISSION_RATE);
  const studentPayoutMinor = workFeeMinor - studentCommissionMinor;
  const totalPlatformShareMinor = studentCommissionMinor + clientFeeMinor; // 25% of work fee

  const meta = {
    gig_id: String(gig.id),
    client_id: String(user.id),
    talent_id: String(gig.talent_id),
    currency,
    work_fee_minor: String(workFeeMinor),
    client_fee_rate: String(CLIENT_FEE_RATE),
    client_fee_minor: String(clientFeeMinor),
    student_payout_minor: String(studentPayoutMinor),
    platform_share_minor: String(totalPlatformShareMinor),
  };

  if (currency === "USD") {
    const site = process.env.SITE_URL;
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: workFeeMinor,
            product_data: { name: gig.title },
          },
        },
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: clientFeeMinor,
            product_data: { name: "Platform & Escrow Fee (5%)" },
          },
        },
      ],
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
    body: JSON.stringify({
      amount: totalAmountMinor,
      currency,
      notes: meta,
    }),
  });
  if (!res.ok) return fail("Payment provider error", 502);

  const order = await res.json();
  return Response.json({
    key,
    orderId: order.id,
    breakdown: {
      workFeeMinor,
      clientFeeMinor,
      totalAmountMinor,
      studentPayoutMinor,
      platformShareMinor: totalPlatformShareMinor,
    },
  });
}
