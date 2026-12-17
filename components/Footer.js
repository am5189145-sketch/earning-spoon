import Link from "next/link";
import Logo from "./Logo";

const links = [["Terms of Service", "terms"], ["Privacy Policy", "privacy"], ["Refund & Escrow Policy", "refund-policy"], ["Contact", "contact"]];

export default function Footer() {
  return (
    <footer className="border-t border-white/10 px-4 py-10">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 md:flex-row md:items-center">
        <Logo />
        <div className="flex flex-wrap gap-5 text-sm text-mist">
          {links.map(([label, slug]) => <Link key={slug} href={`/${slug}`}>{label}</Link>)}
        </div>
      </div>
    </footer>
  );
}
