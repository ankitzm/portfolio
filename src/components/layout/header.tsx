"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";

import { ExternalLink } from "@/components/external-link";
import { RunnerLazy } from "@/components/runner/runner-lazy";
import { nav, socials } from "@/lib/site";

export function Header() {
  const menu = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const close = () => menu.current?.close();

  return (
    <>
      <header className="bg-mist gutter sticky top-0 z-50 flex h-(--bar) items-center justify-between font-semibold">
        <Link href="/" className="tap text-lg tracking-tight">
          Ankit Singh
        </Link>
        <div className="mr-auto ml-4 h-11 max-w-72 flex-1 max-md:mr-4 md:ml-6">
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
          className="tap md:hidden"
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
            <span className="text-lg tracking-tight">Ankit Singh</span>
            <button type="button" onClick={close} className="tap">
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
