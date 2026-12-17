import { admin } from "@/lib/admin";

async function authorize(req, db) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token || !process.env.ADMIN_EMAIL) return false;
  const { data: { user } } = await db.auth.getUser(token);
  return !!user?.email_confirmed_at && user.email.toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase();
}

// Supabase returns at most 1000 rows per request, so page through
async function all(query) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await query().order("id").range(from, from + 999);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

export async function GET(req) {
  const db = admin();
  if (!(await authorize(req, db))) return new Response("Not found", { status: 404 });
  const [orders, profiles, gigs] = await Promise.all([
    all(() => db.from("orders").select("*, gigs(title), order_finals(url)")),
    all(() => db.from("profiles").select("id, full_name, email, role, payout_method")),
    all(() => db.from("gigs").select("id, title, description, talent_id").eq("removed", false)),
  ]);
  return Response.json({ orders, profiles, gigs });
}

export async function POST(req) {
  const db = admin();
  if (!(await authorize(req, db))) return new Response("Not found", { status: 404 });
  const { action, id, ids } = await req.json();
  let q;
  if (action === "paid") q = db.from("orders").update({ paid_out_at: new Date().toISOString() })
    .in("id", ids).eq("status", "completed").is("paid_out_at", null);
  else if (action === "release" || action === "refund") q = db.from("orders")
    .update({ status: action === "release" ? "completed" : "refunded" }).eq("id", id).eq("status", "disputed");
  else if (action === "remove") q = db.from("gigs").update({ removed: true, is_active: false }).eq("id", id);
  else return new Response("Bad request", { status: 400 });
  const { error } = await q;
  return error ? new Response(error.message, { status: 500 }) : Response.json({ ok: true });
}
