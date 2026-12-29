export function Logo({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display leading-none ${className}`}>
      <svg viewBox="0 0 22 21" className="h-[1.2em] w-auto" fill="currentColor" aria-hidden>
        <path d="M1 8c0-5 4.500-8 10-8s10 3 10 8z" />
        <rect y="10" width="22" height="4" rx="2" />
        <path d="M1 16h20v1a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4z" />
      </svg>
      Burger Studio
    </span>
  );
}
