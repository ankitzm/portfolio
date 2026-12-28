import { expect, test } from "@playwright/test";

import { encode, PATTERNS } from "../src/lib/code128";

/** The encoder, against a check character worked out by hand. No browser. */
test("barcode is valid Code 128", () => {
  // 107 distinct values, each 11 modules wide except STOP at 13.
  expect(new Set(PATTERNS).size).toBe(107);
  PATTERNS.forEach((pattern, value) => {
    const modules = [...pattern].reduce((sum, run) => sum + +run, 0);
    expect(modules, `value ${value}`).toBe(value === 106 ? 13 : 11);
  });

  // "PJJ123C": 879 % 103 = 55, whose pattern is 311321.
  const runs = encode("PJJ123C");
  expect(runs).toHaveLength(9 * 6 + 7);
  expect(runs.slice(0, 6).join("")).toBe("211214");
  expect(runs.slice(-13, -7).join("")).toBe("311321");
  expect(runs.slice(-7).join("")).toBe("2331112");

  // Characters outside subset B become spaces, not NaN-wide bars.
  expect(encode("\u65e5\u672c")).toEqual(encode("  "));
});
