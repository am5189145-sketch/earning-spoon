import Legal from "@/components/Legal";

export const metadata = { title: "Terms of Service" };

const sections = [
  [
    "The service",
    "Earning Spoon is a marketplace connecting clients with independent freelancers. Talents are not our employees."
  ],
  [
    "Eligibility",
    "You must be at least 18, give accurate information and keep your account secure."
  ],
  [
    "Commission",
    "Talents pay a 20% platform commission on each completed order and receive 80%. Clients pay a 5% platform & escrow fee on each order, which may change for future orders."
  ],
  [
    "Held payments",
    "Client payments are collected through our payment providers and held until release. Earning Spoon is not a bank or licensed escrow agent."
  ],
  [
    "72-hour auto-approval",
    "After delivery, the client has 72 hours to approve, request a revision or raise a dispute. With no action, the order is automatically approved and payment is released. A new delivery restarts the 72 hours."
  ],
  [
    "Payouts",
    "Talents request withdrawal of completed earnings and are responsible for correct payout details and their own taxes."
  ],
  [
    "Prohibited use",
    "No fake gigs, spam, illegal work, academic cheating, infringing content or off-platform payment requests. We may remove gigs or suspend accounts."
  ],
  [
    "Disputes",
    "Either party may raise a dispute before an order is completed. We review the available evidence and decide on release or refund. Your legal rights are not affected."
  ]
];

export default function Page() {
  return <Legal title="Terms of Service" sections={sections} />;
}
