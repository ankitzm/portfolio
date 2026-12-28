"use client";

import dynamic from "next/dynamic";

/** Loads after the page; the header keeps its place meanwhile. */
export const RunnerLazy = dynamic(
  () => import("./runner").then((module) => module.Runner),
  { ssr: false },
);
