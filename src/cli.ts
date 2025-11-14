// CLI entry for nix-run
import { program } from "commander";
import { nixRun, nixBuild, nixEval, isNixInstalled } from "./index.js";

program
  .name("nix-runner")
  .description("Run Nix packages from Node.js");

program
  .command("run <pkg>")
  .allowUnknownOption(true)
  .action(async (pkg) => {
    const args = process.argv.slice(process.argv.indexOf(pkg) + 2);
    const filtered = args.filter(a => a !== "--");

    const ok = await isNixInstalled();
    if (!ok) {
      console.error("❌ nix not installed");
      process.exit(1);
    }

    await nixRun(pkg, filtered, { stream: true });
  });

program
  .command("eval <expr>")
  .action(async (expr) => {
    const out = await nixEval(expr);
    console.log(JSON.stringify(out, null, 2));
  });

program
  .command("build <target>")
  .action(async (t) => {
    const path = await nixBuild(t);
    console.log(path);
  });

program.parse();
