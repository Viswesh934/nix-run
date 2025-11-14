import { execSync } from "node:child_process";
import { resolveVersion } from "./nixVersion";
import { getCachedStorePath, setCachedStorePath } from "./nixCache";

export type NixRunOptions = {
  version?: string | number;
  args?: string[];
};

function resolveStorePath(attr: string): string {
  // 1. Check cache
  const cached = getCachedStorePath(attr);
  if (cached) return cached;

  // 2. Call Nix
  const output = execSync(
    `nix eval nixpkgs#${attr}.outPath --raw`,
    { encoding: "utf-8" }
  ).trim();

  // 3. Save to cache
  setCachedStorePath(attr, output);

  return output;
}

export async function nixRun(
pkg: string, filtered: string[], p0: { stream: boolean; }, options: NixRunOptions = {}): Promise<string> {
  const attr = resolveVersion({ packageName: pkg, version: options.version });

  // Resolve store path (cached)
  const storePath = resolveStorePath(attr);

  const args = options.args?.join(" ") ?? "";
  const cmd = `${storePath}/bin/${pkg} ${args}`;

  try {
    return execSync(cmd, { encoding: "utf-8" });
  } catch (err: any) {
    throw new Error(`nixRun failed: ${err.message}`);
  }
}
