"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";

import { ExternalLink } from "@/components/external-link";
import { RunnerLazy } from "@/components/runner/runner-lazy";
import { nav, socials } from "@/lib/site";

/** Menu and Close: same size, same corner, so one thumb does both. */
const toggle =
  "h-12 min-w-24 shrink-0 cursor-pointer touch-manipulation rounded-full px-6";

/** A house at the end of the postal run's road, standing on it. */
function HomeLink({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      aria-label="Home"
      onClick={onClick}
      className="grid size-11 shrink-0 place-items-end justify-center pb-[0.15rem]"
    >
      <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true">
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M11.2 2.3a1.2 1.2 0 0 1 1.6 0l9.4 8.4a1 1 0 0 1-.7 1.8H20V23h-5.5v-6.5a2.5 2.5 0 0 0-5 0V23H4V12.5H2.5a1 1 0 0 1-.7-1.8z"
        />
      </svg>
    </Link>
  );
}

export function Header() {
  const menu = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const close = () => menu.current?.close();

  return (
    <>
      <header className="bg-mist gutter sticky top-0 z-50 flex h-(--bar) items-center justify-between font-semibold">
        <div className="mr-auto flex min-w-0 flex-1 md:max-w-96">
          <div className="h-11 min-w-0 flex-1">
            <RunnerLazy />
          </div>
          <HomeLink />
        </div>
        <nav className="hidden gap-9 md:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={path === item.href ? "page" : undefined}
              className="tap decoration-2 underline-offset-8 hover:underline aria-[current=page]:underline"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => menu.current?.showModal()}
          className={`${toggle} bg-ink text-paper ml-3 md:hidden`}
        >
          Menu
        </button>
      </header>

      {/* Native dialog: focus trap, Esc and inert background come free. */}
      <dialog
        ref={menu}
        data-lenis-prevent
        aria-label="Menu"
        className="menu overflow-y-auto"
      >
        <div className="gutter flex min-h-full flex-col justify-between gap-10 pb-8">
          <div className="flex h-(--bar) items-center justify-between font-semibold">
            <HomeLink onClick={close} />
            <button
              type="button"
              onClick={close}
              className={`${toggle} bg-paper text-ink`}
            >
              Close
            </button>
          </div>
          <nav className="flex flex-col gap-3">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={close}
                className="title py-1 text-[clamp(3rem,16vw,5.5rem)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-wrap gap-x-7 gap-y-4 font-semibold">
            {socials.map((s) => (
              <ExternalLink key={s.href} href={s.href} className="tap">
                {s.label}
              </ExternalLink>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
