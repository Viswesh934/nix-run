import { execSync } from "node:child_process";

export const hasNix = (() => {
  try {
    execSync("nix --version", { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
})();

export function maybe(testName: string, fn: jest.ProvidesCallback) {
  if (!hasNix) {
    return test.skip(`${testName} (Nix not installed)`, fn);
  }
  return test(testName, fn);
}
