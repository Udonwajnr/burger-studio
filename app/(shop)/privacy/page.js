import { getShop } from "@/lib/server/shop";

export const metadata = { title: "Privacy", description: "What this site saves, and where." };

const SECTIONS = [
  { title: "What we save", text: "When you order, we save what you ordered and the name, phone number, address and notes you typed at checkout. We need them to cook your food and get it to you." },
  { title: "Where it's kept", text: "Orders are kept in our own order system, which only our staff can open. Your bag, and the key that lets you track your latest order, are kept in your browser." },
  { title: "Cards and tracking", text: "We don't ask for card details. We don't use advertising cookies or analytics." },
  { title: "How to delete it", text: "Clear this site's data in your browser settings to remove your bag. To have your order details deleted, write to us." },
];

export default async function PrivacyPage() {
  const { settings } = await getShop();
  return (
    <div className="px-5 pb-28 pt-32 md:px-8 md:pt-40">
      <h1 className="display text-[clamp(3rem,8.5vw,9rem)] text-crust">Privacy</h1>
      <div className="mt-10 max-w-[62ch] space-y-8 text-lg leading-relaxed">
        {SECTIONS.map(({ title, text }) => (
          <section key={title}>
            <h2 className="mb-2 font-display text-2xl text-crust">{title}</h2>
            <p>{text}</p>
          </section>
        ))}
        <p>Questions? Write to <a href={`mailto:${settings.email}`} className="font-semibold underline underline-offset-4">{settings.email}</a>.</p>
      </div>
    </div>
  );
}
