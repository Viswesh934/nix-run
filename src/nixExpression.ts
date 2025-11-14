// run custom nix expressions
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export class NixExpression {
  /**
   * Evaluate a Nix expression and return raw stdout.
   * Does NOT attempt JSON parsing.
   */
  async eval(expr: string): Promise<string> {
    const { stdout, stderr } = await execFileAsync("nix", [
      "eval",
      "--impure",
      "--expr",
      expr
    ]);

    if (stderr?.trim().length > 0) {
      // Nix sometimes prints warnings on stderr — not always fatal.
      console.warn("[nix warning]", stderr);
    }

    return stdout.trim();
  }

  /**
   * Evaluate a Nix expression and parse the result as JSON.
   * Nix builtins.toJSON makes JSON output possible.
   */
  async evalJSON(expr: string): Promise<any> {
    const wrappedExpr = `builtins.toJSON (${expr})`;

    const { stdout, stderr } = await execFileAsync("nix", [
      "eval",
      "--impure",
      "--expr",
      wrappedExpr
    ]);

    if (stderr?.trim().length > 0) {
      console.warn("[nix warning]", stderr);
    }

    try {
      return JSON.parse(stdout);
    } catch (err) {
      throw new Error(`[nix-runner] JSON parsing failed: ${err}`);
    }
  }
}
