import Legal from "@/components/Legal";

export const metadata = { title: "Refund & Escrow Policy" };

const sections = [
  [
    "Held payments",
    "Your payment is held until you approve the work or the 72-hour auto-approval applies."
  ],
  [
    "Before delivery",
    "If the talent has not delivered by the stated delivery time, or cannot do the work, raise a dispute or email us for a full refund."
  ],
  [
    "After delivery, before approval",
    "Request a revision if changes are needed. If the work does not match the gig, raise a dispute within 72 hours. We may release or refund the payment."
  ],
  [
    "After approval",
    "Approved or auto-approved orders are final, except where the law requires otherwise."
  ],
  [
    "Refund timing",
    "Approved refunds go to the original payment method, initiated within 5 business days. Your bank may take a further 5 to 10 business days."
  ]
];

export default function Page() {
  return <Legal title="Refund & Escrow Policy" sections={sections} />;
}
