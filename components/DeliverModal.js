"use client";
import { useEffect, useRef, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { btn, field } from "@/lib/dashboard";

export default function DeliverModal({ orderId, onDone, onClose }) {
  const ref = useRef(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);

  async function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    const { error } = await getSupabase().rpc("deliver_work", { p_order: orderId, p_preview: f.preview.trim(), p_final: f.final.trim() });
    setBusy(false);
    if (error) setError(error.message);
    else onDone();
  }

  return (
    <dialog ref={ref} onCancel={onClose} className="w-[90%] max-w-md rounded-2xl bg-leaf p-6 text-cream backdrop:bg-black/70">
      <form onSubmit={submit} className="space-y-4">
        <h2 className="font-display text-xl font-bold">Deliver Work</h2>
        <p className="rounded-lg border border-gold p-3 text-sm text-gold">
          Protect your work: add a watermark to the preview, or set it to view-only with downloads disabled. The client sees it immediately.
        </p>
        <label className="block text-sm">Watermarked / View-Only Preview Link
          <input name="preview" type="url" required placeholder="https://" className={field} />
        </label>
        <label className="block text-sm">Final Original File Link
          <input name="final" type="url" required placeholder="https://" className={field} />
          <span className="text-mist">Locked until the client approves or auto-release. Make sure the client can open it.</span>
        </label>
        <p role="alert" className="text-sm text-gold">{error}</p>
        <button disabled={busy} className={`${btn} w-full`}>{busy ? "Sending…" : "Submit Delivery"}</button>
        <button type="button" onClick={onClose} className="w-full text-sm text-mist">Cancel</button>
      </form>
    </dialog>
  );
}
