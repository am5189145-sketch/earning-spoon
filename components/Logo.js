import Link from "next/link";
import { Utensils, Sparkle } from "lucide-react";

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold">
      <span className="relative grid h-9 w-9 place-items-center rounded-full bg-gold text-ink">
        <Utensils size={18} />
        <Sparkle size={12} className="absolute -right-1 -top-1 fill-cream text-cream" />
      </span>
      Earning Spoon
    </Link>
  );
}
