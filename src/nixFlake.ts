import { runExec } from "./utils/exec";
import { logger } from "./utils/logger";

export class NixFlake {
  /**
   * Show full flake metadata.
   * Equivalent to: `nix flake show --json <path>`
   */
  async show(flakeRef: string): Promise<any> {
    logger.debug({ flakeRef }, "flake.show");

    const { stdout } = await runExec("nix", [
      "flake",
      "show",
      flakeRef,
      "--json"
    ]);

    return JSON.parse(stdout);
  }

  /**
   * List available apps from the flake.
   * Example output:
   * {
   *   "packages.x86_64-linux.default": { ... },
   *   "apps.x86_64-linux.my-app": { ... }
   * }
   */
  async listApps(flakeRef: string): Promise<string[]> {
    logger.debug({ flakeRef }, "flake.listApps");

    const flake = await this.show(flakeRef);
    const outputs = flake?.packages ?? {};
    const apps = flake?.apps ?? {};

    const appList: string[] = [];

    for (const sys in apps) {
      for (const appName in apps[sys]) {
        appList.push(`apps.${sys}.${appName}`);
      }
    }

    return appList;
  }

  /**
   * Evaluate a specific attribute from a flake.
   * Equivalent to: `nix eval <flake#attr> --json`
   */
  async evalAttr(flakeRef: string, attr: string): Promise<any> {
    logger.debug({ flakeRef, attr }, "flake.evalAttr");

    const ref = `${flakeRef}#${attr}`;

    const { stdout } = await runExec("nix", [
      "eval",
      ref,
      "--json"
    ]);

    return JSON.parse(stdout);
  }

  /**
   * Run a flake app.
   * Equivalent to: `nix run <flake#app>`
   */
  async runApp(
    flakeRef: string,
    app: string,
    args: string[] = []
  ): Promise<void> {
    logger.info({ flakeRef, app }, "flake.runApp");

    const ref = `${flakeRef}#${app}`;

    await runExec(
      "nix",
      ["run", ref, "--", ...args],
      { stream: true }
    );
  }

  /**
   * Ensures that a flake is valid.
   * Equivalent to: `nix flake check <path>`
   */
  async check(flakeRef: string): Promise<boolean> {
    logger.debug({ flakeRef }, "flake.check");

    try {
      await runExec("nix", ["flake", "check", flakeRef], { stream: false });
      return true;
    } catch {
      return false;
    }
  }
}
