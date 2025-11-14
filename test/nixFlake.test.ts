import { NixFlake } from "../src/nixFlake";

const flake = new NixFlake();

test("NixFlake.show returns an object", async () => {
  const result = await flake.show("github:NixOS/nixpkgs");
  expect(typeof result).toBe("object");
});
