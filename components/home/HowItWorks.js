import { RiseText } from "@/components/ui/RiseText";
import { money } from "@/lib/menu";

// A real sequence, so the numbers carry meaning.
const steps = ({ deliveryFee, freeDeliveryFrom }) => [
  { title: "Pick a burger", text: "Open one to see every layer that goes into it." },
  { title: "Make it yours", text: "Leave off the onion, double the cheese. The burger on screen changes as you do." },
  { title: "We cook it", text: "Nothing goes on the grill until you've ordered. Watch yours get stacked." },
  { title: "Eat it hot", text: `Pick it up free, or we deliver for ${money(deliveryFee)}. Delivery is free from ${money(freeDeliveryFrom)}.` },
];

export function HowItWorks({ settings }) {
  return (
    <section aria-label="How ordering works" className="bg-crust px-5 py-24 text-cream md:px-8 md:py-32">
      <RiseText lines={["From grill", "to grin"]} className="text-[clamp(2.75rem,8vw,8.5rem)] text-cheese" />
      <ol className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 md:mt-20 lg:grid-cols-4">
        {steps(settings).map(({ title, text }, i) => (
          <li key={title}>
            <span className="font-display text-7xl leading-none text-cheese" aria-hidden>{i + 1}</span>
            <h3 className="mt-5 font-display text-2xl leading-tight">{title}</h3>
            <p className="mt-3 max-w-[32ch] text-lg leading-relaxed">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
