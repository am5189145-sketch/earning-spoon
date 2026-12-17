import { Video, Palette, Headset, Keyboard, Share2 } from "lucide-react";

const categories = [["Video Editing", Video], ["Graphic Design", Palette], ["Virtual Assistant", Headset], ["Data Entry", Keyboard], ["Social Media", Share2]];

export default function Hero({ category, setCategory }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
      <h1 className="max-w-3xl font-display text-4xl font-extrabold leading-[1.05] md:text-7xl">
        Small Jobs. Skilled Students &amp; Homemakers.
      </h1>
      <p className="mt-6 max-w-xl text-lg text-mist">
        Earning Spoon — Global Micro-Talent Marketplace. Hire vetted talent globally. Funds stay safely in Escrow until you approve the work.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        {categories.map(([name, Icon]) => (
          <button key={name} aria-pressed={category === name}
            onClick={() => { setCategory(category === name ? "" : name); document.getElementById("gigs").scrollIntoView(); }}
            className="flex items-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-sm aria-pressed:bg-gold aria-pressed:text-ink">
            <Icon size={16} /> {name}
          </button>
        ))}
      </div>
    </section>
  );
}
