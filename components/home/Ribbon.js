const WORDS = ["Seared hard", "Stacked high", "Cooked to order", "Napkins advised"];

/** One slow band of type between two sections. Decorative, so hidden from screen readers. */
export function Ribbon() {
  return (
    <div className="overflow-hidden bg-cheese py-5 text-crust md:py-7" aria-hidden>
      <div className="ribbon flex w-max">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0">
            {[...WORDS, ...WORDS].map((word, i) => (
              <span key={i} className="flex items-center whitespace-nowrap font-display text-3xl leading-none md:text-5xl">
                {word}
                <svg viewBox="0 0 22 21" className="mx-6 h-[0.8em] md:mx-10" fill="currentColor">
                  <path d="M1 8c0-5 4.500-8 10-8s10 3 10 8z" /><rect y="10" width="22" height="4" rx="2" /><path d="M1 16h20v1a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4z" />
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
