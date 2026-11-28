// An ACP agent whose initialize advertises `agentCapabilities.mcpCapabilities.http` takes Obot's own servers as URLs
// instead of a proxy process each. The handshake happens after a session's server list is built, so the answer is
// remembered per launch command: the next session can use endpoints, and an agent that never advertises keeps stdio.
const advertised = new Map<string, boolean>();

function key(driverKind: string, cli: string): string {
  return `${driverKind}\0${cli}`;
}

export function rememberMcpHttp(driverKind: string, cli: string, supported: boolean): void {
  advertised.set(key(driverKind, cli), supported);
}

export function mcpHttpAdvertised(driverKind: string, cli: string): boolean {
  return advertised.get(key(driverKind, cli)) === true;
}

/** Tests only: the map is process-wide on purpose. */
export function forgetMcpHttp(): void {
  advertised.clear();
}
