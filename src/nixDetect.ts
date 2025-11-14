// detect nix installation, flakes, etc.
// src/nixDetect.ts
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export type NixDetection = {
  installed: boolean;
  version: string | null;
  flakeSupport: boolean;
  inFlakeProject: boolean;
  projectRoot: string | null;
};

export function isNixThere(): boolean {
  try {
    execSync("nix --version", { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

export function getNixVersion(): string | null {
  try {
    const output = execSync("nix --version", {
      encoding: "utf-8",
    }).trim();
    return output.replace("nix (Nix) ", "");
  } catch {
    return null;
  }
}

export function detectFlakeProject(startDir: string = process.cwd()): {
  inFlakeProject: boolean;
  projectRoot: string | null;
} {
  let dir = startDir;

  while (true) {
    const flakePath = path.join(dir, "flake.nix");
    if (fs.existsSync(flakePath)) {
      return {
        inFlakeProject: true,
        projectRoot: dir,
      };
    }

    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }

  return {
    inFlakeProject: false,
    projectRoot: null,
  };
}

/**
 * Full detection helper (recommended)
 */
export function detectNix(): NixDetection {
  const installed = isNixThere();
  const version = installed ? getNixVersion() : null;

  const flakeSupport = version ? compareVersion(version, "2.4") >= 0 : false;
  const flakeProject = detectFlakeProject();

  return {
    installed,
    version,
    flakeSupport,
    inFlakeProject: flakeProject.inFlakeProject,
    projectRoot: flakeProject.projectRoot,
  };
}

/**
 * Simple semantic version compare
 */
function compareVersion(a: string, b: string): number {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);

  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  return 0;
}
