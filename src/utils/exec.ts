// exec utility
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { logger } from "./logger";

const execFileAsync = promisify(execFile);

export interface ExecOptions {
  cwd?: string;
  timeout?: number;
  env?: NodeJS.ProcessEnv;
  stream?: boolean; // stream output live?
}

export async function runExec(
  cmd: string,
  args: string[],
  opts: ExecOptions = {}
): Promise<{ stdout: string; stderr: string; code: number }> {

  logger.debug({ cmd, args, opts }, "running exec");

  // STREAMING MODE (for nix build, nix run)
  if (opts.stream) {
    return new Promise((resolve, reject) => {
      const child = spawn(cmd, args, {
        cwd: opts.cwd,
        env: { ...process.env, ...opts.env },
        stdio: ["ignore", "pipe", "pipe"]
      });

      let stdout = "";
      let stderr = "";

      child.stdout.on("data", (d) => {
        stdout += d.toString();
        process.stdout.write(d); // live stream
      });

      child.stderr.on("data", (d) => {
        stderr += d.toString();
        process.stderr.write(d); // live stream
      });

      child.on("close", (code) => {
        if (code === 0) {
          resolve({ stdout, stderr, code: 0 });
        } else {
          reject(new ExecError(cmd, args, code ?? -1, stdout, stderr));
        }
      });

      if (opts.timeout) {
        setTimeout(() => {
          child.kill("SIGTERM");
          reject(new Error(`Command timed out after ${opts.timeout}ms`));
        }, opts.timeout);
      }
    });
  }

  // NORMAL MODE
  try {
    const { stdout, stderr } = await execFileAsync(cmd, args, {
      cwd: opts.cwd,
      env: { ...process.env, ...opts.env },
      timeout: opts.timeout,
    });

    return { stdout, stderr, code: 0 };
  } catch (err: any) {
    throw new ExecError(cmd, args, err.code, err.stdout, err.stderr);
  }
}

export class ExecError extends Error {
  constructor(
    cmd: string,
    args: string[],
    public code: number,
    public stdout: string,
    public stderr: string
  ) {
    super(`Command failed: ${cmd} ${args.join(" ")}\nExit code: ${code}`);
  }
}
