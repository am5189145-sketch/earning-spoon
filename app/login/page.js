"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Briefcase, Wallet } from "lucide-react";
import Logo from "@/components/Logo";
import { getSupabase } from "@/lib/supabase";

const roles = [["client", "Client (Want to Hire)", Briefcase], ["talent", "Talent (Want to Earn)", Wallet]];
const field = "w-full rounded-lg bg-ink px-4 py-3 outline-none focus:ring-2 focus:ring-gold";

export default function Login() {
  const router = useRouter();
  const [signup, setSignup] = useState(true);
  const [role, setRole] = useState("client");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const { email, password, name } = Object.fromEntries(new FormData(e.currentTarget));
    const auth = getSupabase().auth;
    const { data, error } = signup
      ? await auth.signUp({ email, password, options: { data: { role, full_name: name }, emailRedirectTo: window.location.origin } })
      : await auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setMessage(error.message);
    else if (data.session) router.push(`/dashboard/${data.user.user_metadata.role || "client"}`);
    else setMessage("Check your email to confirm your account.");
  }

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <Logo />
      <form onSubmit={submit} className="mt-8 space-y-4 rounded-2xl bg-leaf p-6">
        <h1 className="font-display text-2xl font-bold">{signup ? "Create your account" : "Welcome back"}</h1>
        {signup && (
          <>
            <div className="grid grid-cols-2 gap-3">
              {roles.map(([value, label, Icon]) => (
                <button type="button" key={value} onClick={() => setRole(value)} aria-pressed={role === value}
                  className="rounded-xl border border-gold/30 p-3 text-sm aria-pressed:bg-gold aria-pressed:text-ink">
                  <Icon className="mx-auto mb-2" />{label}
                </button>
              ))}
            </div>
            <input name="name" required placeholder="Full name" aria-label="Full name" className={field} />
          </>
        )}
        <input name="email" type="email" required placeholder="Email" aria-label="Email" className={field} />
        <input name="password" type="password" required minLength={8} placeholder="Password" aria-label="Password" className={field} />
        <button disabled={busy} className="w-full rounded-full bg-gold py-3 font-semibold text-ink disabled:opacity-60">
          {busy ? "Please wait…" : signup ? "Sign Up" : "Log In"}
        </button>
        <p role="status" className="text-sm text-gold">{message}</p>
        <button type="button" onClick={() => { setSignup(!signup); setMessage(""); }} className="text-sm text-mist underline">
          {signup ? "Have an account? Log in" : "New here? Sign up"}
        </button>
      </form>
    </main>
  );
}
