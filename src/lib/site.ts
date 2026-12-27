/** Nav and socials. No server-only imports: client-safe. */

export const nav = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/experience", label: "Experience" },
  { href: "/#booking", label: "Contact" },
] as const;

export const socials = [
  { href: "https://github.com/ankitzm", label: "GitHub" },
  { href: "https://x.com/ankitzm", label: "X" },
  { href: "https://medium.com/@ankitzm", label: "Medium" },
  { href: "https://www.linkedin.com/in/ankitzm", label: "LinkedIn" },
] as const;
