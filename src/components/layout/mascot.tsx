/** The letter itself, on its feet and waving. */
export function Mascot() {
  return (
    <svg
      viewBox="0 0 46 40"
      className="h-12 w-auto"
      fill="none"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g className="stroke-ink">
        <path d="M17 26v9.5h-3.5M27 26v9.5h3.5" />
        <path d="M10 19c-4 1-5.5 4-4.5 7.5" />
        <path className="wave" d="M33 19c4.5-.5 7-3.5 7.5-8.5" />
      </g>
      <rect
        x="9"
        y="8"
        width="26"
        height="19"
        rx="2"
        className="fill-vermilion"
      />
      <path className="stroke-paper" d="m12 11.5 10 8 10-8" />
    </svg>
  );
}
