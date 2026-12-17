"use client";
import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { box, btn, money } from "@/lib/dashboard";

async function api(body) {
  const { data: { session } } = await getSupabase().auth.getSession();
  const res = await fetch("/api/admin", {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${session?.access_token}` },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(res.status === 404 ? "Page not found" : await res.text());
  return res.json();
}

export default function Admin() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("payouts");
  const [error, setError] = useState("");
  const load = useCallback(() => api().then(setData).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);
  if (!data) return <p className="min-h-[60vh] p-10">{error || "Loading…"}</p>;

  const { orders, profiles, gigs } = data;
  const person = Object.fromEntries(profiles.map((p) => [p.id, p]));
  const sum = (list, key) => ["USD", "INR"].map((c) =>
    money(list.filter((o) => o.currency === c).reduce((s, o) => s + Number(o[key]), 0), c)).join(" + ");
  const queue = Object.values(orders
    .filter((o) => o.status === "completed" && o.payout_requested_at && !o.paid_out_at)
    .reduce((g, o) => { (g[o.talent_id + o.currency] ??= []).push(o); return g; }, {}));
  const act = (body, question) => confirm(question) && api(body).then(load).catch((e) => setError(e.message));
  const stats = [
    ["GMV (excl. refunds)", sum(orders.filter((o) => o.status !== "refunded"), "amount")],
    ["20% Commission Earned", sum(orders.filter((o) => o.status === "completed"), "platform_fee")],
    ["Talents", profiles.filter((p) => p.role === "talent").length],
    ["Clients", profiles.filter((p) => p.role === "client").length],
  ];

  return (
    <main className="mx-auto min-h-[70vh] max-w-4xl space-y-4 px-4 py-10">
      <h1 className="font-display text-3xl font-bold">Admin</h1>
      <p role="alert" className="text-gold">{error}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {stats.map(([k, v]) => <div key={k} className={box}><p className="text-sm text-mist">{k}</p><p className="text-xl font-bold">{v}</p></div>)}
      </div>
      <div className="flex gap-4">
        {[["payouts", "Payout Queue"], ["mod", "Disputes & Moderation"]].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} className={tab === id ? "text-gold underline" : ""}>{label}</button>
        ))}
      </div>

      {tab === "payouts" ? (
        <>
          {!queue.length && <p className="text-mist">No payout requests.</p>}
          {queue.map((list) => {
            const t = person[list[0].talent_id];
            return (
              <div key={t.id + list[0].currency} className={`${box} space-y-2 break-all`}>
                <p>{t.full_name} ({t.email})</p>
                <p className="text-mist">{t.payout_method}</p>
                <p className="font-bold">{money(list.reduce((s, o) => s + Number(o.talent_net_earning), 0), list[0].currency)}</p>
                <button className={btn} onClick={() => act({ action: "paid", ids: list.map((o) => o.id) }, "Have you already sent this money?")}>Mark as Paid</button>
              </div>
            );
          })}
        </>
      ) : (
        <>
          <h2 className="text-xl font-bold">Disputes</h2>
          {orders.filter((o) => o.status === "disputed").map((o) => (
            <div key={o.id} className={`${box} space-y-2 break-all`}>
              <p>{o.gigs?.title}: {money(o.amount, o.currency)}</p>
              <p className="text-sm text-mist">Client: {person[o.client_id]?.email}<br />Talent: {person[o.talent_id]?.email}<br />
                Payment: {o.payment_ref}<br />Delivery: {o.delivery_file_url || "none"}<br />Final: {o.order_finals?.url || "none"}<br />Revision note: {o.revision_note || "none"}</p>
              <div className="flex gap-3">
                <button className={btn} onClick={() => act({ action: "release", id: o.id }, "Release to talent?")}>Release</button>
                <button className={btn} onClick={() => act({ action: "refund", id: o.id }, "Have you refunded this in Stripe/Razorpay?")}>Mark Refunded</button>
              </div>
            </div>
          ))}
          <h2 className="text-xl font-bold">Gigs</h2>
          {gigs.map((g) => (
            <div key={g.id} className={`${box} space-y-2 break-words`}>
              <p>{g.title} · {person[g.talent_id]?.email}</p>
              <p className="text-sm text-mist">{g.description}</p>
              <button className="text-gold underline" onClick={() => act({ action: "remove", id: g.id }, "Remove this gig?")}>Delete gig</button>
            </div>
          ))}
        </>
      )}
    </main>
  );
}
