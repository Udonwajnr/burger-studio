export function Seal({ className = "" }) {
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden>
      <circle cx="80" cy="80" r="80" fill="#ffbc00" />
      <circle cx="80" cy="80" r="73" fill="none" stroke="#7a2106" strokeWidth="2.5" />
      <circle cx="80" cy="80" r="44" fill="#7a2106" />
      <path id="seal-ring" d="M80 80m-53 0a53 53 0 1 1 106 0a53 53 0 1 1-106 0" fill="none" />
      <g className="seal-ring">
        <text fill="#7a2106" fontSize="15" className="font-display">
          <textPath href="#seal-ring" textLength="326">Stacked by hand ★ Stacked by hand ★ </textPath>
        </text>
      </g>
      <g fill="#ffbc00" transform="translate(56 58) scale(2.18)">
        <path d="M1 8c0-5 4.500-8 10-8s10 3 10 8z" />
        <rect y="10" width="22" height="4" rx="2" />
        <path d="M1 16h20v1a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4z" />
      </g>
    </svg>
  );
}
