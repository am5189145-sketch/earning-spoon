import Legal from "@/components/Legal";

export const metadata = { title: "Privacy Policy" };

const sections = [
  [
    "What we collect",
    "Name, email, country, account type, payout details, gigs, orders and delivery files."
  ],
  [
    "Payment data",
    "Stripe and Razorpay process card and bank payments. We do not see or store your full card number, CVV or UPI PIN."
  ],
  [
    "How we use it",
    "To run accounts and orders, pay talents, prevent fraud, resolve disputes and meet legal duties."
  ],
  [
    "Sharing",
    "With our hosting and database provider (Supabase), payment providers and authorities where legally required. We do not sell personal data."
  ],
  [
    "Storage and security",
    "Data may be processed outside your country. Access is restricted and protected, but no system is completely secure."
  ],
  [
    "Your rights",
    "You can ask to access, correct or delete your data by emailing us. Some transaction records must be kept by law."
  ]
];

export default function Page() {
  return <Legal title="Privacy Policy" sections={sections} />;
}
