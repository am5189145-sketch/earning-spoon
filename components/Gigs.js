"use client";
import { useEffect, useState } from "react";
import CheckoutModal from "./CheckoutModal";
import { getSupabase } from "@/lib/supabase";
import { Star, Clock } from "lucide-react";

// Shown only while the database has no gigs
const samples = [
  ["Edit a 60-second reel", "Aarav S.", "Student", 4.9, "2 days", 15, 1200, "Video Editing"],
  ["Design a logo for your shop", "Priya M.", "Homemaker", 4.8, "3 days", 25, 2000, "Graphic Design"],
  ["5 hours of inbox and calendar help", "Fatima K.", "Homemaker", 5.0, "5 days", 30, 2400, "Virtual Assistant"],
  ["Enter 500 rows into a spreadsheet", "Daniel O.", "Student", 4.7, "1 day", 10, 800, "Data Entry"],
  ["A week of Instagram posts", "Maria L.", "Student", 4.9, "4 days", 35, 2800, "Social Media"],
  ["3 YouTube thumbnails", "Neha R.", "Homemaker", 4.8, "2 days", 12, 950, "Graphic Design"],
];

const sampleGigs = samples.map(([title, name, badge, rating, time, price_usd, price_inr, category]) =>
  ({ id: title, title, name, badge, rating, time, price_usd, price_inr, category, sample: true }));

async function fetchGigs() {
  const db = getSupabase();
  const { data, error } = await db.from("gigs").select("*").eq("is_active", true).order("created_at", { ascending: false });
  if (error) throw error;
  if (!data.length) return sampleGigs;
  const people = await db.from("public_profiles").select("*").in("id", data.map((g) => g.talent_id));
  const byId = Object.fromEntries((people.data ?? []).map((p) => [p.id, p]));
  return data.map((g) => ({ ...g, name: byId[g.talent_id]?.full_name || "Talent",
    badge: { student: "Student", homemaker: "Homemaker" }[byId[g.talent_id]?.user_type],
    time: `${g.delivery_days} day${g.delivery_days > 1 ? "s" : ""}` }));
}

export default function Gigs({ query, category }) {
  const [currency, setCurrency] = useState("USD");
  const [gigs, setGigs] = useState(null);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState(null);
  useEffect(() => { fetchGigs().then(setGigs).catch(() => setFailed(true)); }, []);
  const q = query.trim().toLowerCase();
  const shown = (gigs ?? []).filter((g) => (!category || g.category === category) && `${g.title} ${g.name} ${g.category}`.toLowerCase().includes(q));
  return (
    <section id="gigs" className="mx-auto max-w-6xl scroll-mt-32 px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-3xl font-bold">Ready-to-Hire Micro-Gigs</h2>
        <div className="flex rounded-full bg-leaf p-1 text-sm">
          {["USD", "INR"].map((c) => (
            <button key={c} onClick={() => setCurrency(c)} aria-pressed={currency === c}
              className="rounded-full px-4 py-1 aria-pressed:bg-gold aria-pressed:text-ink">
              {c === "USD" ? "USD $" : "INR ₹"}
            </button>
          ))}
        </div>
      </div>
      {!shown.length && <p className="mt-8 text-mist">{failed ? "Couldn’t load gigs. Please refresh." : !gigs ? "Loading gigs…" : "No gigs match. Clear the search or category."}</p>}
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((g) => (
          <li key={g.id} className="flex flex-col rounded-2xl bg-leaf p-5">
            <div className="flex items-center justify-between text-sm">
              <span>{g.name}</span>
              {g.badge && <span className="rounded-full border border-gold/50 px-2 py-0.5 text-xs text-gold">{g.badge}</span>}
            </div>
            <h3 className="mt-4 flex-1 font-display text-xl font-semibold">{g.title}</h3>
            <div className="mt-4 flex gap-4 text-sm text-mist">
              <span className="flex items-center gap-1"><Star size={14} className="fill-gold text-gold" />{g.rating ? g.rating.toFixed(1) : "New"}</span>
              <span className="flex items-center gap-1"><Clock size={14} />{g.time}</span>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
              <strong className="text-2xl">{currency === "USD" ? `$${g.price_usd}` : `₹${Number(g.price_inr).toLocaleString("en-IN")}`}</strong>
              <button disabled={g.sample} onClick={() => setSelected(g)} className="rounded-full bg-gold px-5 py-2 text-sm font-semibold text-ink disabled:opacity-50">
                {g.sample ? "Sample" : "Hire Now"}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {selected && <CheckoutModal gig={selected} currency={currency} onClose={() => setSelected(null)} />}
    </section>
  );
}
