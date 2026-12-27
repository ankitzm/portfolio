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

export function Header() {
  const menu = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const close = () => menu.current?.close();

  return (
    <>
      <header className="bg-mist gutter sticky top-0 z-50 flex h-(--bar) items-center justify-between font-semibold">
        <div className="mr-auto h-11 w-[50vw] min-w-0 md:w-auto md:max-w-104 md:flex-1 md:pr-8">
          <RunnerLazy />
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
          <div className="flex h-(--bar) items-center justify-end font-semibold">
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
