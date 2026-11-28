// A Microsoft Store (MSIX) install runs from C:\Program Files\WindowsApps. That tree grants execute only to the
// package identity, and a process an agent forks breaks away from that identity, so any command pointing back into
// the package fails with ERROR_ACCESS_DENIED (WinError 5). Obot's MCP proxies are Node scripts, so they run on a
// Node runtime outside the package: the one bundled at resources/runtime/node.exe, staged into the data directory on
// first use, or one already installed on PATH.
import { copyFileSync, mkdirSync, renameSync, rmSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { delimiter, dirname, isAbsolute, join } from "node:path";
import { SERVER_ROOT } from "./proxy-paths.ts";

const PACKAGE_DIRECTORY = /[\\/]WindowsApps[\\/]/iu;
const STAGED_DIRECTORY = "runtime";

/** A path inside an MSIX package: readable only while the reading process still holds the package identity. */
export function isPackagePath(path: string): boolean {
  return PACKAGE_DIRECTORY.test(path);
}

export interface RuntimeInputs {
  platform?: NodeJS.Platform;
  execPath?: string;
  env?: NodeJS.ProcessEnv;
  dataDir?: string;
  resourcesRoot?: string;
  packaged?: boolean;
}

function isFile(path: string): boolean {
  try {
    return statSync(path, { throwIfNoEntry: false })?.isFile() ?? false;
  } catch {
    return false;
  }
}

/** The Store build is the only one that cannot execute its own package: `process.windowsStore` is Electron's own MSIX flag. */
export function isStoreInstall(inputs: RuntimeInputs = {}): boolean {
  const platform = inputs.platform ?? process.platform;
  if (platform !== "win32") return false;
  if (inputs.packaged !== undefined) return inputs.packaged;
  const env = inputs.env ?? process.env;
  return isPackagePath(inputs.execPath ?? process.execPath)
    || env.OMB_WINDOWS_STORE === "1"
    || (process as { windowsStore?: boolean }).windowsStore === true;
}

function dataDirectory(inputs: RuntimeInputs): string {
  const env = inputs.env ?? process.env;
  return inputs.dataDir ?? env.OMB_DATA_DIR ?? join(env.USERPROFILE || homedir(), ".obot");
}

function findBundledNode(inputs: RuntimeInputs): string | null {
  const env = inputs.env ?? process.env;
  const candidates = [
    inputs.resourcesRoot,
    env.OMB_RESOURCES_PATH,
    (process as { resourcesPath?: string }).resourcesPath,
    join(dirname(SERVER_ROOT), "resources"),
    dirname(SERVER_ROOT),
    dirname(dirname(SERVER_ROOT)),
  ].filter((p): p is string => Boolean(p));

  for (const root of candidates) {
    const candidate = join(root, STAGED_DIRECTORY, "node.exe");
    if (isFile(candidate)) return candidate;
  }
  return null;
}

/** A running executable keeps its file and directory locked on Windows, so each build stages under its own name and
 * an app update never has to replace a file in use. */
function stagedNode(source: string, inputs: RuntimeInputs): string | null {
  const info = statSync(source, { throwIfNoEntry: false });
  if (!info?.isFile()) return null;
  const target = join(dataDirectory(inputs), STAGED_DIRECTORY, `node-${info.size}-${Math.round(info.mtimeMs)}`, "node.exe");
  if (isFile(target)) return target;
  const temporary = `${target}.${process.pid}.tmp`;
  try {
    mkdirSync(dirname(target), { recursive: true, mode: 0o700 });
    copyFileSync(source, temporary);
    renameSync(temporary, target);
    return target;
  } catch (error) {
    rmSync(temporary, { force: true });
    console.warn(`[mcp] could not stage the bundled Node runtime: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  } finally {
    rmSync(temporary, { force: true });
  }
}

/** `PATH` as the engine will see it. A Store install can have no Node at all, hence the bundled copy first. */
export function nodeOnPath(inputs: RuntimeInputs = {}): string | null {
  const platform = inputs.platform ?? process.platform;
  const env = inputs.env ?? process.env;
  const names = platform === "win32" ? ["node.exe", "node"] : ["node"];
  const extensions = platform === "win32" ? (env.PATHEXT ?? ".COM;.EXE;.BAT;.CMD").split(";").filter(Boolean) : [""];
  for (const directory of (env.PATH ?? env.Path ?? "").split(delimiter)) {
    if (!directory) continue;
    for (const name of names) {
      for (const extension of extensions) {
        const candidate = join(directory, extension && !name.toLowerCase().endsWith(extension.toLowerCase()) ? name + extension : name);
        if (isFile(candidate) && !isPackagePath(candidate)) return candidate;
      }
    }
  }
  return null;
}

let memoized: { value: string | null } | null = null;

/** The command for a Node child outside the app package; null when a Store install has none, which callers must treat
 * as a setup failure rather than a spawn that Windows will refuse. Memoized for the default environment only. */
export function mcpNodeCommand(inputs?: RuntimeInputs): string | null {
  if (inputs) return resolve(inputs);
  memoized ??= { value: resolve({}) };
  return memoized.value;
}

/** Exported for tests and for the one caller that must rebuild after an app update. */
export function forgetMcpNodeCommand(): void {
  memoized = null;
}

function resolve(inputs: RuntimeInputs): string | null {
  const platform = inputs.platform ?? process.platform;
  const env = inputs.env ?? process.env;
  const execPath = inputs.execPath ?? process.execPath;
  const override = env.OMB_MCP_NODE;
  if (override && isAbsolute(override) && isFile(override) && !isPackagePath(override)) return override;
  if (!isStoreInstall({ ...inputs, platform, env, execPath })) return execPath;
  const source = findBundledNode(inputs);
  const bundled = source ? stagedNode(source, inputs) : null;
  if (bundled) return bundled;
  return nodeOnPath({ ...inputs, platform, env });
}

/** Nothing can start an Obot tool server: the message is what the person reads, so name the one action that fixes it. */
export function mcpRuntimeError(): Error {
  return new Error(
    "Obot's tool bridge cannot start: this Microsoft Store install found no Node runtime outside the app package, "
    + "and Windows refuses to run programs from inside it. Update OTECH BOT from the Microsoft Store, then retry.",
  );
}

/** A value for a descriptor Windows will accept, or a setup error instead of an opaque ERROR_ACCESS_DENIED. */
export function requireMcpNodeCommand(inputs?: RuntimeInputs): string {
  const command = mcpNodeCommand(inputs);
  if (!command) throw mcpRuntimeError();
  return command;
}
