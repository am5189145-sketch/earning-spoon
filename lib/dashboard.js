"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabase } from "./supabase";

export const box = "rounded-2xl bg-leaf p-5";
export const field = "w-full rounded-lg bg-ink px-4 py-2";
export const btn = "rounded-full bg-gold px-5 py-2 font-semibold text-ink disabled:opacity-60";
export const money = (n, c) => new Intl.NumberFormat(c === "INR" ? "en-IN" : "en-US", { style: "currency", currency: c }).format(n);

export function useDashboard(role) {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const db = getSupabase();
    const { data: { user } } = await db.auth.getUser();
    if (!user) return router.replace("/login");
    const me = await db.from("profiles").select("*").eq("id", user.id).single();
    if (me.error) return setError(me.error.message);
    if (me.data.role !== role) return router.replace(`/dashboard/${me.data.role}`);
    setProfile(me.data);
    const res = await db.from("orders").select("*, gigs(title), order_finals(url)").eq(`${role}_id`, user.id).order("created_at", { ascending: false });
    if (res.error) setError(res.error.message);
    else setOrders(res.data);
  }, [role, router]);

  useEffect(() => { load(); }, [load]);
  return { profile, orders, error, load };
}

export async function openDelivery(path) {
  if (path.startsWith("https://")) return window.open(path, "_blank", "noopener,noreferrer");
  const { data, error } = await getSupabase().storage.from("deliveries").createSignedUrl(path, 300, { download: true });
  if (error) alert(error.message);
  else window.location.assign(data.signedUrl);
}
