import { resolveVersion } from "../src/nixVersion";

test("resolves known version", () => {
  expect(resolveVersion({ packageName: "nodejs", version: "20" })).toBe("nodejs_20");
});

test("throws on unknown package", () => {
  expect(() => resolveVersion({ packageName: "unknown", version: "1" })).toThrow();
});
