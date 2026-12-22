"use client";
import { useState } from "react";
import { useDashboard, box, field, btn, money } from "@/lib/dashboard";
import DeliverModal from "@/components/DeliverModal";
import GigCoverField from "@/components/GigCoverField";
import { getSupabase } from "@/lib/supabase";

const RATE = Number(process.env.NEXT_PUBLIC_USD_INR || 90); // update to the current rate
const categories = ["Video Editing", "Graphic Design", "Virtual Assistant", "Data Entry", "Social Media"];

export default function TalentDashboard() {
  const { profile, orders, error, load } = useDashboard("talent");
  const [usd, setUsd] = useState(10);
  const [coverUrl, setCoverUrl] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [delivering, setDelivering] = useState(null);
  if (!profile) return <p className="p-10">{error || "Loading…"}</p>;

  const total = (test) => ["USD", "INR"].map((c) =>
    money(orders.filter((o) => o.currency === c && test(o)).reduce((s, o) => s + Number(o.talent_net_earning), 0), c)).join(" + ");
  const cards = [
    ["Available to Withdraw", total((o) => o.status === "completed" && !o.paid_out_at)],
    ["In Escrow (Pending Approval)", total((o) => o.status === "escrow_funded" || o.status === "delivered")],
    ["Total Earned", total((o) => o.status === "completed")],
  ];

  async function run(e, action, success, onSuccess) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    const { error } = await action(Object.fromEntries(new FormData(form)));
    setBusy(false);
    setMessage(error ? error.message : success);
    if (!error) {
      form.reset();
      if (onSuccess) onSuccess();
      load();
    }
  }

  const savePayout = ({ method, account }) => getSupabase().from("profiles")
    .update({ payout_method: `${method}: ${account.trim()}` }).eq("id", profile.id);

  const publish = (f) => getSupabase().from("gigs").insert({
    talent_id: profile.id,
    title: f.title,
    description: f.description,
    category: f.category,
    price_usd: usd,
    price_inr: Math.round(usd * RATE),
    delivery_days: Number(f.days),
    cover_url: coverUrl || null,
  });

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <h1 className="font-display text-3xl font-bold">Talent Dashboard</h1>
      <p role="status" className="sticky top-2 text-gold">{message || error}</p>
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label} className={box}><p className="text-sm text-mist">{label}</p><p className="mt-2 text-xl font-bold">{value}</p></div>
        ))}
      </div>

      <button disabled={busy} className={btn} onClick={async () => {
        const { error } = await getSupabase().rpc("request_payout");
        setMessage(error ? error.message : "Withdrawal requested");
        load();
      }}>Request Withdrawal</button>

      <form onSubmit={(e) => run(e, savePayout, "Payout details saved")} className={`${box} space-y-3`}>
        <h2 className="text-xl font-bold">Payout Settings</h2>
        <p className="break-all text-sm text-mist">Saved: {profile.payout_method || "none"}</p>
        <select name="method" aria-label="Payout method" className={field}><option>UPI</option><option>PayPal</option><option>Bank SWIFT</option></select>
        <input name="account" required aria-label="Payout details" placeholder="UPI ID, PayPal email, or SWIFT + account number" className={field} />
        <button disabled={busy} className={btn}>Save</button>
      </form>

      <form onSubmit={(e) => run(e, publish, "Gig published", () => setCoverUrl(""))} className={`${box} space-y-3`}>
        <h2 className="text-xl font-bold">Create New Gig</h2>
        <input name="title" required placeholder="Title" aria-label="Title" className={field} />
        <textarea name="description" required placeholder="Description" aria-label="Description" className={field} />
        <select name="category" aria-label="Category" className={field}>{categories.map((c) => <option key={c}>{c}</option>)}</select>
        <label className="block text-sm">Price in USD ($5–$100)
          <input type="number" min="5" max="100" required value={usd} onChange={(e) => setUsd(e.target.value)} className={field} />
        </label>
        <p className="text-sm text-mist">≈ {money(Math.round(usd * RATE), "INR")}</p>
        <GigCoverField userId={profile.id} value={coverUrl} onChange={setCoverUrl} />
        <input name="days" type="number" min="1" required placeholder="Delivery days" aria-label="Delivery days" className={field} />
        <button disabled={busy} className={btn}>Publish Gig</button>
      </form>

      <h2 className="text-xl font-bold">Active Orders</h2>
      {orders.filter((o) => !["completed", "refunded"].includes(o.status)).map((o) => (
        <div key={o.id} className={`${box} space-y-3`}>
          <p>{o.gigs?.title}: {money(o.amount, o.currency)} ({o.status.replace("_", " ")})</p>
          {o.revision_note && <p className="text-gold">Revision requested: {o.revision_note}</p>}
          {o.status === "escrow_funded" && <button onClick={() => setDelivering(o.id)} className={btn}>Deliver Work</button>}
        </div>
      ))}
      {delivering && <DeliverModal orderId={delivering} onClose={() => setDelivering(null)}
        onDone={() => { setDelivering(null); setMessage("Work delivered"); load(); }} />}
    </main>
  );
}
