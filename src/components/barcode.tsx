import { encode } from "@/lib/code128";

/** Text as a barcode a scanner can read off the screen. */
export function Barcode({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const runs = encode(value);
  // Running start offset per run; last entry is the total symbol width.
  const offsets = runs.reduce<number[]>(
    (acc, run) => [...acc, acc[acc.length - 1] + run],
    [0],
  );
  const width = offsets[offsets.length - 1];

  // Even runs are bars, odd runs are the gaps between them.
  const bars = runs.map((run, i) =>
    i % 2 === 0 ? (
      <rect key={i} x={offsets[i]} width={run} height={100} />
    ) : null,
  );

  return (
    <svg
      viewBox={`0 0 ${width} 100`}
      preserveAspectRatio="none"
      fill="currentColor"
      role="img"
      aria-label={`Barcode: ${value}`}
      className={className}
    >
      {bars}
    </svg>
  );
}
