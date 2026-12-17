import { MousePointerClick, ShieldCheck, BadgeCheck } from "lucide-react";

const steps = [
  [MousePointerClick, "Choose a Gig", "Compare skills, ratings and delivery times."],
  [ShieldCheck, "Pay into Safe Escrow", "Your money is held, not sent to the talent yet."],
  [BadgeCheck, "Approve Work & Release Payment", "Check the delivery, then release the funds."],
];

export default function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <h2 className="font-display text-3xl font-bold">How It Works</h2>
      <ol className="mt-8 grid gap-8 md:grid-cols-3">
        {steps.map(([Icon, title, text], i) => (
          <li key={title} className="border-t-2 border-gold pt-5">
            <Icon className="text-gold" />
            <h3 className="mt-3 text-lg font-semibold">{i + 1}. {title}</h3>
            <p className="mt-2 text-mist">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
