// version pinning helpers
// src/nixVersion.ts

export type VersionOptions = {
  packageName: string;
  version?: string | number;
};

const VERSION_MAP: Record<string, Record<string, string>> = {
  nodejs: {
    "20": "nodejs_20",
    "18": "nodejs_18",
    "16": "nodejs_16",
  },
  python: {
    "3.11": "python311",
    "3.10": "python310"
  }
};

/**
 * Resolve package + optional version to a Nix attribute.
 * Example: nodejs + 20 → "nodejs_20"
 */
export function resolveVersion({ packageName, version }: VersionOptions): string {
  if (!version) return packageName;

  const pkg = VERSION_MAP[packageName];
  if (!pkg) {
    throw new Error(`Version pinning not supported for package: ${packageName}`);
  }

  const resolved = pkg[String(version)];
  if (!resolved) {
    const available = Object.keys(pkg).join(", ");
    throw new Error(
      `Invalid version for ${packageName}: ${version}. Available: ${available}`
    );
  }

  return resolved;
}
