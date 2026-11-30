import type { FeederCalls, OfflineAlertsCalls } from "../../identities/client.ts";
import type { ClientConnection } from "./request.ts";

import type { IdentityResponse } from "../../identities/index.ts";
import { identityAdminPath } from "../../identities/index.ts";
import { identityFeederPath } from "../../identities/feeders.ts";
import { identityOfflineAlertsPath } from "../../identities/offline-alerts.ts";
import { isIdentityResponse } from "./generated/validators.js";
import { send } from "./request.ts";

interface AdminCalls {
  readonly makeAdmin: (name: string) => Promise<IdentityResponse>;
  readonly removeAdmin: (name: string) => Promise<IdentityResponse>;
}

function flagCall(
  server: ClientConnection,
  method: "PUT" | "DELETE",
  path: string,
): (name: string) => Promise<IdentityResponse> {
  return async (name) => {
    const answer = await send(server, { isExpected: isIdentityResponse, method, params: { name }, path });
    return answer;
  };
}

function agentFlagCalls(
  server: ClientConnection,
): FeederCalls<IdentityResponse> & OfflineAlertsCalls<IdentityResponse> {
  return {
    makeFeeder: flagCall(server, "PUT", identityFeederPath),
    removeFeeder: flagCall(server, "DELETE", identityFeederPath),
    turnOffOfflineAlerts: flagCall(server, "DELETE", identityOfflineAlertsPath),
    turnOnOfflineAlerts: flagCall(server, "PUT", identityOfflineAlertsPath),
  };
}

function adminCalls(server: ClientConnection): Pick<AdminCalls, "makeAdmin" | "removeAdmin"> {
  return {
    makeAdmin: flagCall(server, "PUT", identityAdminPath),
    removeAdmin: flagCall(server, "DELETE", identityAdminPath),
  };
}

export { adminCalls, agentFlagCalls };
