import Link from "next/link";

/** Return to sender: the envelope that never found its address. */
export default function NotFound() {
  return (
    <main className="px-3 pb-3 md:px-4 md:pb-4">
      <div className="bg-vermilion text-paper flex min-h-[calc(100svh-var(--bar)-1rem)] flex-col justify-between gap-16 rounded-md p-5 md:p-[clamp(1.75rem,3vw,3.5rem)]">
        <p className="max-w-[34ch] text-lg leading-snug font-medium md:text-xl">
          Error 404. There&apos;s no page at this address. It may have moved, or
          the link has a typo.
        </p>
        <div>
          <h1 className="title text-[clamp(3.5rem,13vw,15rem)]">
            Return to sender
          </h1>
          <Link
            href="/"
            className="bg-paper text-ink hover:bg-ink hover:text-paper mt-8 inline-block rounded-full px-7 py-4 text-lg font-semibold transition-colors"
          >
            Go to the homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
