"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { money, btn } from "@/lib/dashboard";

const loadRazorpay = () => new Promise((resolve, reject) => {
  if (window.Razorpay) return resolve();
  const s = document.createElement("script");
  s.src = "https://checkout.razorpay.com/v1/checkout.js";
  s.onload = resolve;
  s.onerror = () => reject(new Error("Could not load Razorpay"));
  document.body.appendChild(s);
});

export default function CheckoutModal({ gig, currency, onClose }) {
  const ref = useRef(null);
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const price = money(currency === "INR" ? gig.price_inr : gig.price_usd, currency);

  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);

  async function pay() {
    setBusy(true);
    setError("");
    try {
      const { data: { session } } = await getSupabase().auth.getSession();
      if (!session) return router.push("/login");
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ gigId: gig.id, currency }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (data.url) return window.location.assign(data.url);
      await loadRazorpay();
      ref.current.close(); // the dialog would cover Razorpay's window
      new window.Razorpay({
        key: data.key, order_id: data.orderId, name: "Earning Spoon", description: gig.title,
        handler: () => router.push("/dashboard/client?paid=1"),
        modal: { ondismiss: onClose },
      }).open();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <dialog ref={ref} onCancel={onClose} className="w-[90%] max-w-sm rounded-2xl bg-leaf p-6 text-cream backdrop:bg-black/70">
      <h2 className="font-display text-xl font-bold">{gig.title}</h2>
      <dl className="my-5 grid grid-cols-2 gap-2">
        <dt>Gig Price</dt><dd className="text-right">{price}</dd>
        <dt>Client Fee (launch offer)</dt><dd className="text-right">0%</dd>
        <dt className="font-bold">Total Payable</dt><dd className="text-right font-bold text-gold">{price}</dd>
      </dl>
      <p role="alert" className="mb-3 text-sm text-gold">{error}</p>
      <button onClick={pay} disabled={busy} className={`${btn} w-full`}>
        {busy ? "Please wait…" : `Pay with ${currency === "INR" ? "Razorpay" : "Stripe"}`}
      </button>
      <button onClick={onClose} className="mt-3 w-full text-sm text-mist">Cancel</button>
    </dialog>
  );
}
