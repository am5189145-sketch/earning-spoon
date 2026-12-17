import { company } from "@/components/Legal";

export default function Contact() {
  return (
    <main className="mx-auto min-h-[60vh] max-w-3xl space-y-2 px-4 py-20">
      <h1 className="font-display text-4xl font-bold">Contact</h1>
      <p>{company.name}</p><p>{company.address}</p><p>{company.email}</p><p>{company.phone}</p>
    </main>
  );
}
