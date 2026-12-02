import fc from "fast-check";
import { it } from "vitest";

// biome-ignore lint/style/noMagicNumbers: this reason is long enough
const value = JSON.parse("1") as number;
// @ts-expect-error
const other: string = value;

it.skip("is skipped", () => {
  fc.assert(fc.property(fc.integer(), () => other.length > 0), { numRuns: 5 });
});
