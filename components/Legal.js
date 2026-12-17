// Fill these in before submitting to Razorpay / Stripe
export const company = { name: "[Legal business name]", address: "[Registered address]", email: "support@earningspoon.com", phone: "[Phone]" };

export default function Legal({ title, sections }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl font-bold">{title}</h1>
      <p className="mt-2 text-sm text-mist">Last updated: 17 December 2026 · Operated by {company.name}</p>
      {sections.map(([h, t]) => (
        <section key={h} className="mt-8"><h2 className="text-xl font-semibold text-gold">{h}</h2><p className="mt-2 text-mist">{t}</p></section>
      ))}
      <p className="mt-10">Contact: {company.email} · {company.address}</p>
    </main>
  );
}
