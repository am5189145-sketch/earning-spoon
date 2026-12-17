"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import Logo from "./Logo";
import { getSupabase } from "@/lib/supabase";

export default function Navbar({ query, setQuery }) {
  const [user, setUser] = useState(null);
  useEffect(() => {
    const { data } = getSupabase().auth.onAuthStateChange((_, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-ink/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Logo />
        <label className="order-last flex w-full items-center gap-2 rounded-full bg-leaf px-4 py-2 lg:order-none lg:w-80">
          <Search size={16} className="text-mist" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search gigs or talent"
            aria-label="Search gigs or talent" className="w-full bg-transparent text-sm outline-none placeholder:text-mist" />
        </label>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <a href="#gigs">Browse Gigs</a>
          <Link href="/become-talent">Become a Talent</Link>
          {user && <Link href={`/dashboard/${user.user_metadata.role || "client"}`}>Dashboard</Link>}
          {user ? (
            <button onClick={() => getSupabase().auth.signOut()} className="rounded-full border border-gold px-4 py-2">Log out</button>
          ) : (
            <Link href="/login" className="rounded-full bg-gold px-4 py-2 font-semibold text-ink">Login / Sign Up</Link>
          )}
        </div>
      </nav>
    </header>
  );
}
