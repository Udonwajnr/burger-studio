import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Drift } from "@/components/ui/Drift";
import { RiseText } from "@/components/ui/RiseText";

export function Story() {
  return (
    <section id="story" aria-label="Our story" className="overflow-hidden px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-8 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-10 lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl sm:aspect-[4/5]">
            <Drift scale={[1.2, 1.05]} className="absolute inset-0">
              <Image src="/images/photos/double-smash.jpeg" alt="Double Smash burger with cheddar melting over two patties" fill sizes="(min-width: 1280px) 440px, (min-width: 640px) 38vw, 90vw" className="object-cover" />
            </Drift>
          </div>
          <div>
            <RiseText lines={["Messy", "by design"]} className="text-[clamp(2.75rem,6.2vw,5.5rem)] text-crust" />
            <div className="mt-6 max-w-[58ch] space-y-4 text-lg leading-relaxed">
              <p>
                We called it a studio because of how we argue. About whether onions go over or under the bacon. About how long a
                bun should toast. About which pickle deserves to be there.
              </p>
              <p>
                A burger is only a few things in the right order, so the order is what we care about. Sauce at the bottom, where
                it can&apos;t slide out. Cheese against the beef, while it&apos;s still hot. Cold things last.
              </p>
              <p>Then you pick it up, and all that planning ends up on your hands. That&apos;s how we know it worked.</p>
            </div>
          </div>
        </div>
        <div className="mt-14 grid items-center gap-8 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] sm:gap-10 md:mt-20 lg:gap-16">
          <div>
            <p className="display max-w-[18ch] text-[clamp(1.75rem,3.4vw,2.75rem)] text-crust">We&apos;d rather make a few burgers well than fifty fine.</p>
            <Button href="/menu" variant="outline" className="mt-6">See the menu</Button>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl max-sm:order-first">
            <Drift scale={[1.15, 1.02]} className="absolute inset-0">
              <Image src="/images/photos/garden.jpeg" alt="The Garden burger with a chickpea patty, tomato, cucumber and dill yogurt" fill sizes="(min-width: 1280px) 440px, (min-width: 640px) 38vw, 90vw" className="object-cover object-[50%_45%]" />
            </Drift>
          </div>
        </div>
      </div>
    </section>
  );
}
