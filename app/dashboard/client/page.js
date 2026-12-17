"use client";
import { useState } from "react";
import { useDashboard, openDelivery, box, btn, money } from "@/lib/dashboard";
import { getSupabase } from "@/lib/supabase";

const labels = { escrow_funded: "In Escrow", delivered: "Delivered - Action Required", completed: "Completed", disputed: "Disputed", refunded: "Refunded" };

export default function ClientDashboard() {
  const { profile, orders, error, load } = useDashboard("client");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  if (!profile) return <p className="p-10">{error || "Loading…"}</p>;

  async function call(name, args) {
    setBusy(true);
    const res = await getSupabase().rpc(name, args);
    setMessage(res.error?.message || "Order updated");
    await load();
    setBusy(false);
  }

  return (
    <main className="mx-auto min-h-[70vh] max-w-4xl space-y-4 px-4 py-10">
      <h1 className="font-display text-3xl font-bold">Client Dashboard</h1>
      <p role="status" className="text-gold">{message || error}</p>
      <button onClick={load} className="text-sm underline">Refresh orders (new payments can take a minute)</button>
      {!orders.length && <p className="text-mist">No orders yet.</p>}
      {orders.map((o) => (
        <div key={o.id} className={`${box} space-y-3`}>
          <p className="font-semibold">{o.gigs?.title}: {money(o.amount, o.currency)}</p>
          <p className="text-sm text-gold">{labels[o.status]}</p>
          {o.delivery_file_url && o.status !== "escrow_funded" && (
            <button onClick={() => openDelivery(o.delivery_file_url)} className="underline">Open preview</button>
          )}
          {o.status === "completed" && o.order_finals ? (
            <button onClick={() => openDelivery(o.order_finals.url)} className={btn}>Open Final File</button>
          ) : o.status === "delivered" && <p className="text-sm text-mist">🔒 Final file unlocks when you approve.</p>}
          {["escrow_funded", "delivered"].includes(o.status) && (
            <button disabled={busy} className="block text-sm text-mist underline"
              onClick={() => confirm("Raise a dispute on this order?") && call("open_dispute", { order_id: o.id })}>Raise Dispute</button>
          )}
          {o.status === "delivered" && (
            <>
              <p className="text-sm text-mist">Auto-releases {new Date(o.auto_release_at).toLocaleString()}</p>
              <div className="flex flex-wrap gap-3">
                <button disabled={busy} className={btn}
                  onClick={() => confirm("Release payment? This can’t be undone.") && call("review_order", { order_id: o.id, approve: true })}>
                  Approve &amp; Release Payment
                </button>
                <button disabled={busy} className="rounded-full border border-gold px-5 py-2"
                  onClick={() => { const note = prompt("What should be changed?"); if (note?.trim()) call("request_revision", { order_id: o.id, note }); }}>
                  Request Revision
                </button>
              </div>
            </>
          )}
        </div>
      ))}
    </main>
  );
}
