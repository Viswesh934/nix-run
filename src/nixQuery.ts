// resolve store paths, search pkgs
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export class NixQuery {
  /**
   * Search for a package inside nixpkgs using `nix search nixpkgs`.
   * Returns parsed JSON-like data with name, attribute, version, description.
   */
  async search(query: string): Promise<Array<{ name: string; attr: string; description?: string }>> {
      const { stdout } = await execFileAsync("nix", [
      "search",
      "nixpkgs",
      query,
      "--json"
    ], {
      maxBuffer: 1024 * 1024 * 10, // 10MB buffer
    });

    const data = JSON.parse(stdout);
    const results: any[] = [];

    for (const attr in data) {
      const item = data[attr];
      results.push({
        name: item?.pname || item?.name || attr,
        attr,
        description: item?.description,
      });
    }

    return results;
  }

  /**
   * Resolve a store path using `nix build` dry-run mode.
   * Produces a derivation output path like `/nix/store/...-ripgrep-13.0`
   */
  async resolveStorePath(attr: string): Promise<string | null> {
    try {
      const { stdout } = await execFileAsync("nix", [
        "build",
        attr,
        "--no-link",
        "--print-out-paths"
      ], {
        maxBuffer: 1024 * 1024 * 5, // 5MB buffer
      });

      return stdout.trim() || null;
    } catch (err) {
      return null;
    }
  }

  /**
   * Return true if attr exists and builds successfully.
   */
  async exists(attr: string): Promise<boolean> {
    const path = await this.resolveStorePath(attr);
    return path !== null;
  }

  /**
   * Returns all versions of a package under nixpkgs.
   * Example: resolveVersions("nodejs")
   */
  async resolveVersions(pkg: string): Promise<string[]> {
    const results = await this.search(pkg);

    return results
      .filter(r => r.attr.includes(pkg))
      .map(r => r.attr);
  }
}
