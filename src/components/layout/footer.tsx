import Link from "next/link";

import { ExternalLink } from "@/components/external-link";
import { nav, socials } from "@/lib/site";
import { Sea } from "./sea";

const link = "tap inline-block py-1.5 underline-offset-4 hover:underline";

export function Footer() {
  return (
    <footer className="bg-ink text-paper relative isolate overflow-clip">
      <Sea>
        <div className="gutter pt-16 md:pt-[clamp(4rem,6vw,7rem)]">
          <p className="title text-night text-[clamp(3.4rem,17.5vw,6rem)] md:text-[12.4vw] md:whitespace-nowrap">
            Everything ships
          </p>
          <div className="mt-10 flex flex-wrap gap-x-16 gap-y-8 text-lg font-medium md:mt-[2.5vw] md:gap-x-24">
            <ul>
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={link}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul>
              {socials.map((social) => (
                <li key={social.href}>
                  <ExternalLink href={social.href} className={link}>
                    {social.label}
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Sea>
      <p className="gutter relative -mt-4 pb-6 text-sm">
        © {new Date().getFullYear()} Ankit Singh
      </p>
    </footer>
  );
}
