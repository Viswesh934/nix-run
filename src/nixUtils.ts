// Utility functions for nix-run
import { execa } from "execa";

export async function isNixInstalled() {
  try {
    await execa("nix", ["--version"]);
    return true;
  } catch {
    return false;
  }
}

export async function nixEval(target: string) {
  const out = await execa("nix", ["eval", "--json", target]);
  return JSON.parse(out.stdout);
}

export async function nixBuild(target: string) {
  const out = await execa("nix", ["build", target, "--no-link"]);
  return out.stdout.trim();
}
