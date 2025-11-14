// nix shell support
// src/nixShell.ts
import { execSync } from "node:child_process";
import { resolveVersion } from "./nixVersion";

export type NixShellOptions = {
  packages: Array<{ name: string; version?: string | number }>;
  command: string;
  quiet?: boolean;
};

export function nixShell(options: NixShellOptions): string {
  const { packages, command, quiet } = options;

  if (!packages.length) {
    throw new Error("nixShell: packages[] cannot be empty");
  }

  // Resolve all packages through version resolver
  const resolvedPkgs = packages.map((p) =>
    resolveVersion({ packageName: p.name, version: p.version })
  );

  // Build full command
  const pkgArgs = resolvedPkgs.map((p) => `nixpkgs#${p}`).join(" ");
  const fullCmd = `nix shell ${pkgArgs} -c ${command}`;

  try {
    const output = execSync(fullCmd, {
      encoding: "utf-8",
      stdio: quiet ? "pipe" : "inherit",
    });

    return output ?? "";
  } catch (err: any) {
    throw new Error(
      `nixShell failed (cmd: ${fullCmd}): ${err.message}`
    );
  }
}
