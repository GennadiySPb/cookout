import { serveCommand, serveSyntax } from "./serve.ts";
import type { ServeLayers } from "./serve-stores.ts";
import { adminCommand } from "./admin.ts";

export function serverCommands(layers: ServeLayers): readonly [ReturnType<typeof serveCommand>, typeof adminCommand] {
  return [serveCommand(layers), adminCommand];
}

export const serverSyntax = [serveSyntax, adminCommand] as const;

export { cookoutServer, type ServeLayers } from "./serve.ts";
