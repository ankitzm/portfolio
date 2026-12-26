import { useId } from "react";

/** A round cancellation: place on the rim, date across the middle. */
export function Postmark({
  place,
  date,
  className = "",
}: {
  place: string;
  date: [string, string];
  className?: string;
}) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      aria-hidden="true"
    >
      <circle cx="100" cy="100" r="97" />
      <circle cx="100" cy="100" r="62" />
      <path id={id} stroke="none" d="M100 172a72 72 0 1 1 .1 0" />
      <g fill="currentColor" stroke="none" fontWeight="700" textAnchor="middle">
        <text fontSize="19" letterSpacing="1">
          <textPath href={`#${id}`} startOffset="50%">
            {place}
          </textPath>
        </text>
        <text x="100" y="96" fontSize="22">
          {date[0]}
        </text>
        <text x="100" y="122" fontSize="22">
          {date[1]}
        </text>
      </g>
    </svg>
  );
}
