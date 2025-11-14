import { isNixInstalled } from "../src/nixUtils";

test("isNixInstalled returns a boolean", async () => {
  const result = await isNixInstalled();
  expect(typeof result).toBe("boolean");
});
