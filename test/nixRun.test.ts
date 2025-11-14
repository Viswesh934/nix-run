import { nixRun } from "../src/nixRun";

test("nixRun throws on invalid package", async () => {
  await expect(
    nixRun("notapackage", [], { stream: false })
  ).rejects.toThrow();
});
// Note: To test a real package, you need Nix installed and a valid package name.
