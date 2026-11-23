import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// Um único comando prepara os binários e executa o navegador contra a build real.
const cwd = fileURLToPath(new URL("../", import.meta.url));
const env = { ...process.env, VITE_API_BASE_URL: "http://127.0.0.1:18080" };
const mavenArgs = ["-B", ...(process.env.E2E_MAVEN_OFFLINE === "true" ? ["-o"] : []),
  "-f", "../backend/pom.xml", "-DskipTests", "package"];
const steps = [
  // A linha Maven tem somente argumentos fixos. Os argumentos CLI do Playwright
  // vão diretamente ao Node e nunca são interpolados no interpretador Windows.
  process.platform === "win32"
    ? [process.env.ComSpec ?? "cmd.exe", ["/d", "/s", "/c", `mvn ${mavenArgs.join(" ")}`]]
    : ["mvn", mavenArgs],
  [process.execPath, ["node_modules/typescript/bin/tsc", "-b"]],
  [process.execPath, ["node_modules/typescript/bin/tsc", "--project", "tsconfig.e2e.json"]],
  [process.execPath, ["node_modules/vite/bin/vite.js", "build", "--configLoader", "runner"]],
  [process.execPath, ["node_modules/@playwright/test/cli.js", "test", ...process.argv.slice(2)]],
];
for (const [command, args] of steps) {
  const result = spawnSync(command, args, {
    cwd, env, stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
