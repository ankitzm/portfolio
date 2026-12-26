import type { Metadata } from "next";

import { getPosts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Dispatches — Ankit Singh",
  description: "Letters sent outward: articles and notes.",
};

export default async function DispatchesPage() {
  const posts = await getPosts();

  return (
    <main className="gutter min-h-[70svh] pt-[clamp(3rem,7vw,7rem)] pb-[clamp(6rem,11vw,11rem)]">
      <h1 className="title text-[clamp(3.5rem,13vw,15rem)]">Dispatches</h1>
      {posts.length === 0 ? (
        <p className="mt-6 max-w-[36ch] text-lg leading-snug font-medium md:text-2xl">
          Nothing here yet. Until then, I write on{" "}
          <a href="https://medium.com/@ankitzm" className="wipe font-semibold">
            Medium
          </a>
          .
        </p>
      ) : (
        <ul className="border-ink mt-16 border-b">
          {posts.map((post) => (
            <li key={post.url} className="border-ink border-t">
              <a
                href={post.url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-vermilion grid gap-x-8 gap-y-2 py-6 transition-colors md:grid-cols-[minmax(0,1fr)_10rem_6rem] md:items-baseline"
              >
                <span className="text-2xl font-semibold tracking-tight md:text-4xl">
                  {post.title}
                </span>
                <span>{post.date}</span>
                <span className="md:text-right">{post.minutes} min read</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
