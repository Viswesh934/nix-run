import { isNixThere, getNixVersion } from "../src/nixDetect";

test("isNixThere returns a boolean", () => {
  expect(typeof isNixThere()).toBe("boolean");
});

test("getNixVersion returns string or null", () => {
  const result = getNixVersion();
  expect(result === null || typeof result === "string").toBe(true);
});
