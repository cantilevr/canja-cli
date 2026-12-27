import {
  configure,
  inviteOwner,
  listAccounts,
  turnProductOff,
  turnProductOn,
} from "@cantilevr/canja-api-admin-client";
import type { ApiConfig } from "#/api/config.js";

export type AdminClient = {
  inviteOwner: typeof inviteOwner;
  turnProductOn: typeof turnProductOn;
  turnProductOff: typeof turnProductOff;
  listAccounts: typeof listAccounts;
};

export function adminClient(config: ApiConfig): AdminClient {
  configure({ baseUrl: config.url, headers: { "Canja-Api-Key": config.key } });
  return { inviteOwner, turnProductOn, turnProductOff, listAccounts };
}
