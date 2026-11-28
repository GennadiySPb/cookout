import { Array as Arr, Effect, Schema } from "effect";
import type { DialectForms, SqlDatabase } from "./adapters/sql-database.ts";
import type { Fails } from "./errors.ts";
import type { IdentityName } from "../../../identities/index.ts";
import { isIdentityName } from "../../../identities/index.ts";
import { unreadable } from "./errors.ts";

interface AdminsAwaitingLoginLinksSection {
  readonly takeAdminsAwaitingLoginLinks: () => Fails<readonly IdentityName[]>;
}

const NameRow = Schema.Struct({ identity_name: Schema.String.pipe(Schema.refine(isIdentityName)) });

const ADMIN: DialectForms<string> = { postgres: "admin", sqlite: "admin = 1" };
const ACTIVE: DialectForms<string> = { postgres: "NOT deactivated", sqlite: "deactivated = 0" };

const PERSON_TOKENS = `SELECT t.token_hash FROM tokens AS t JOIN identities AS i ON i.name = t.identity_name
  WHERE i.kind = 'human'`;

function movingOver(dialect: SqlDatabase["dialect"]): readonly string[] {
  return [
    `INSERT INTO admins_awaiting_login_links (identity_name)
     SELECT name FROM identities WHERE kind = 'human' AND ${ADMIN[dialect]} AND ${ACTIVE[dialect]}`,
    `UPDATE credential_lineage SET parent_hash = NULL WHERE parent_hash IN (${PERSON_TOKENS})`,
    `UPDATE login_credentials SET made_with = NULL WHERE made_with IN (${PERSON_TOKENS})`,
    "DELETE FROM tokens WHERE identity_name IN (SELECT name FROM identities WHERE kind = 'human')",
    "DROP TABLE admin_setting",
  ];
}

const MOVING_OVER_MIGRATION = Arr.join(
  Arr.map(
    ["CREATE TABLE admins_awaiting_login_links (identity_name TEXT PRIMARY KEY) STRICT", ...movingOver("sqlite")],
    (statement) => `${statement};`,
  ),
  "\n",
);

const POSTGRES_MOVING_OVER_MIGRATION: readonly string[] = [
  'CREATE TABLE admins_awaiting_login_links (identity_name text COLLATE "C" PRIMARY KEY)',
  ...movingOver("postgres"),
];

const NONE_AWAITING: readonly IdentityName[] = [];

function memoryAdminsAwaitingLoginLinks(): AdminsAwaitingLoginLinksSection {
  return { takeAdminsAwaitingLoginLinks: () => Effect.succeed(NONE_AWAITING) };
}

function sqlAdminsAwaitingLoginLinks(db: SqlDatabase): AdminsAwaitingLoginLinksSection {
  return {
    takeAdminsAwaitingLoginLinks: () =>
      db.transaction(
        Effect.gen(function* takeAwaiting() {
          const rows = yield* db.all("SELECT identity_name FROM admins_awaiting_login_links ORDER BY identity_name");
          const names = yield* Effect.forEach(
            rows,
            (row) =>
              Effect.mapBoth(Schema.decodeUnknownEffect(NameRow)(row), {
                onFailure: unreadable,
                onSuccess: ({ identity_name }) => identity_name,
              }),
            { concurrency: 1 },
          );
          yield* db.run("DELETE FROM admins_awaiting_login_links");
          return names;
        }),
      ),
  };
}

export {
  type AdminsAwaitingLoginLinksSection,
  MOVING_OVER_MIGRATION,
  POSTGRES_MOVING_OVER_MIGRATION,
  memoryAdminsAwaitingLoginLinks,
  sqlAdminsAwaitingLoginLinks,
};
