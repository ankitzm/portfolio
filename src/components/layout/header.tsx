"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";

import { ExternalLink } from "@/components/external-link";
// import { RunnerLazy } from "@/components/runner/runner-lazy";
import { nav, socials } from "@/lib/site";
import { Mascot } from "./mascot";

/** Menu and Close: plain words, but a thumb-sized area around them. */
const toggle =
  "-mr-5 h-12 min-w-20 shrink-0 cursor-pointer touch-manipulation px-5 text-right";

export function Header() {
  const menu = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const close = () => menu.current?.close();

  return (
    <>
      <header className="bg-mist gutter sticky top-0 z-50 flex h-(--bar) items-center justify-between font-semibold">
        <Link href="/" aria-label="Home" className="-ml-1 py-1">
          <Mascot />
        </Link>
        {/* The playable postal run, switched off for now. To bring it back,
            put this in place of the link above:
        <div className="mr-auto h-11 w-[50vw] min-w-0 md:w-auto md:max-w-104 md:flex-1 md:pr-8">
          <RunnerLazy />
        </div> */}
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
          className={`${toggle} md:hidden`}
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
            <button type="button" onClick={close} className={toggle}>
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
