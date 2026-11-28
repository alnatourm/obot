# Windows Store AppContainer and MCP execution

Technical blueprint — Obot **v0.1.165**.

Status: architecture blueprint for the Microsoft Store (MSIX) delivery of the
desktop app, focused on how MCP tool servers execute under the Windows
AppContainer sandbox, and what changed in v0.1.165 to make that possible.

## Scope

This document covers:

- why MCP tool servers cannot run inside a Microsoft Store package as delivered
  before v0.1.165;
- the component layout of MCP execution on a Store install after v0.1.165;
- the runtime resolution rules (`server/mcp-runtime.ts`);
- the turn sequence that spawns an MCP proxy on a Store install;
- the failure mode and its fix;
- the configuration surface.

It is one of the two documents added for the v0.1.165 release, together with the
[release notes](../releases/v0.1.165-release-notes.md).

## The constraint: execute-only package identity

A Microsoft Store (MSIX) install of OTECH BOT runs from
`C:\Program Files\WindowsApps`, and that tree grants execute only to the package
identity. A process an agent harness forks breaks away from that identity, so
any command pointing back into the package fails with `ERROR_ACCESS_DENIED`
(WinError `0x80070005`).

Obot's MCP proxies are Node scripts, so they cannot run on the app's own
executable (`process.execPath`) when that executable lives inside the package.
Before v0.1.165 the spawn command was simply the running executable; on a Store
install that meant every tool server the bots used — agents, browser, data,
computer, email, device and custom MCP servers — could not start.

## Components

```text
Microsoft Store install (MSIX) — OTECH BOT 0.1.165
  App container: execute-only under the OTECHSPACE.OTECHBOT package identity
  C:\Program Files\WindowsApps\OTECHSPACE.OTECHBOT\...\Obot.exe

  Obot desktop (Electron main + server/)
    turn start → MCP server list → requireMcpNodeCommand()
      │
      │  a child must not point back into the package (WinError 0x80070005)
      ▼
  Standalone Node runtime (outside the package)
    OMB_MCP_NODE override → bundled resources/runtime/node.exe → staged to
    <dataDir>/runtime/node-<size>-<mtime>/node.exe, or Node on PATH (outside the
    package)
      │
      ▼
  MCP proxy child process (SPAWNED_PROXIES.*)
      │  stdio JSON-RPC 2.0  or  loopback HTTP (harness backend, bearer token)
      ▼
  Agent harness (engine CLI: Claude Code, ACP agents, chat runtime, Grok, …)
      │  tools/list / find_tool / use_tool / tool call
      ▼
  Obot server (tool catalog, gates, harness backend)
```

## Runtime resolution

All MCP child processes are resolved through one module, `server/mcp-runtime.ts`,
and every spawn site funnels through it:

| Function | Responsibility |
|---|---|
| `isStoreInstall` | Whether the running app is a Microsoft Store install (win32; the Electron MSIX flag, `OMB_WINDOWS_STORE=1`, or an `execPath` under a `WindowsApps` path). |
| `mcpNodeCommand` | The command an MCP child should run: `OMB_MCP_NODE` override → bundled standalone runtime → `PATH` lookup. |
| `stagedNode` | Copies the bundled `node.exe` into `<dataDir>/runtime/node-<size>-<mtime>/node.exe` (per-build folder, atomic rename, so an app update never replaces a file in use). |
| `nodeOnPath` | Scans `PATH` for a `node` executable outside the package. |
| `requireMcpNodeCommand` | Returns the resolved command, or throws the actionable `mcpRuntimeError`. |
| `mcpRuntimeError` | The error a Store install answers with when no runtime outside the package can be found. |

Resolution order for an MCP child:

1. `OMB_MCP_NODE` — an absolute path to a Node executable outside the package.
2. The standalone runtime bundled into the package (`resources/runtime/node.exe`),
   staged into the data directory on first use.
3. A `Node` executable found on `PATH` outside the package.

For a Microsoft Store install the result must be outside the package; for
installer, portable and source builds the resolver falls back to the app's own
executable, which is what those builds have always used.

## Sequence: a turn that needs an MCP server

```text
turn starts (Microsoft Store install)
  Obot server ──builds the turn's MCP server list──▶ turnStdioMcpServers
      │                                                    │
      │              requireMcpNodeCommand()               │
      │                                                    ▼
      │                                        standalone Node runtime
      │                                        (staged / OMB_MCP_NODE / PATH)
      │                                                    │
      │                                                    ▼
      │                                        MCP proxy child process
      │                                                    │
      │   stdio JSON-RPC 2.0                              │
      │◀──▶  agent harness (engine CLI)                  │
      │                                                    │
      │        tools/list / find_tool / use_tool / tool call
      │                                                    │
      ▼                                                    ▼
  Obot server ◀── loopback HTTP (harness backend) ◀── MCP proxy
```

1. The Obot server builds the turn's MCP server list for the bot's engine.
2. `turnStdioMcpServers` (`server/drivers/turn-mcp.ts`) maps each integration
   (agents, browser, data, computer, email, device, custom) to a stdio server and
   re-points a server whose command is the app's own executable at the resolved
   runtime via `requireMcpNodeCommand()`.
3. The proxies and gates themselves (`server/mcp-gate-config.ts`) spawn their
   children with the resolved runtime, `options.execPath ?? requireMcpNodeCommand()`
   (and its turn-level counterpart), so the gate, the remote proxy and the
   per-kind harness proxy all run on the same runtime.
4. The agents proxy a turn starts (`server/agents-bridge-switch.ts`,
   `agentsProxyLaunch()`) resolves the same way.
5. The chosen runtime runs the proxy script (`server/proxy-paths.ts`,
   `SPAWNED_PROXIES.*`); the agent harness speaks MCP to it, and tool calls reach
   the Obot server through the harness backend over loopback HTTP with the
   internal bearer token.

## Failure mode

When a Microsoft Store install resolves no Node runtime outside the package, the
spawn throws `mcpRuntimeError`:

> Obot's tool bridge cannot start: this Microsoft Store install found no Node
> runtime outside the app package, and Windows refuses to run programs from
> inside it. Update OTECH BOT from the Microsoft Store, then retry.

The fix is therefore an update of the Store package, which is what v0.1.165 ships
and what the [release notes](../releases/v0.1.165-release-notes.md#upgrade-path)
call the upgrade path for.

## Configuration surface

| Variable | Purpose |
|---|---|
| `OMB_MCP_NODE` | Absolute path to a Node executable outside the package; wins over the bundled runtime. |
| `OMB_DATA_DIR` | Data directory used for the staged runtime (`%USERPROFILE%\.obot` by default). |
| `OMB_RESOURCES_PATH` | Resources root used to find the bundled runtime. |
| `OMB_WINDOWS_STORE` | Marks a Microsoft Store install (`1`). |
| `ELECTRON_RUN_AS_NODE` | Runs a spawned child (agents proxy) as Node. |
| `OMB_AGENTS_TOOL_BRIDGE` | Tool bridge switch for a turn's agents server. |
| `OMB_GATE_*` | Gate name, upstream, budget, tool scope, spill directory and private configuration. |

## Security notes

- A gated server records the upstream it will judge in the environment
  (`OMB_GATE_UPSTREAM`) rather than in an argument list, so credentials never reach
  `argv`.
- The harness backend is reached over loopback HTTP with a bearer token; plain
  HTTP is accepted only for loopback and private networks.
- Tool results are held by the gate up to a budget and spilled to disk, and tool
  schemas reject unknown fields; see the
  [MCP server reference](mcp-server.md) and the
  [agents tool bridge](agents-tool-bridge.md).

## Related documentation

- [Obot MCP server](../mcp-server.md)
- [Agents tool bridge](../agents-tool-bridge.md)
- [Releasing](../releasing.md)
- [Self-hosting the Obot server](../self-hosting.md)
- [Release notes for v0.1.165](../releases/v0.1.165-release-notes.md)
