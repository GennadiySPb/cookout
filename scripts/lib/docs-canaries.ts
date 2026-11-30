import { listedUrls, urlFailures, urlsIn } from "./docs-urls.ts";
import { cliReferenceGaps } from "./cli-reference.ts";
import { cookoutSyntax } from "../../app/modules/cli/server.ts";
import { linkFailures } from "./docs-links.ts";
import { readFileSync } from "node:fs";

interface DocsCanary {
  readonly caught: boolean;
  readonly code: string;
  readonly file: string;
  readonly planted: boolean;
}

const ROOT = "lint/canary/docs";
const CLI_REFERENCE = `${ROOT}/cli.md`;
const NO_ENTRY = "no entry for `cookout ack`";
const NO_COMMAND = "entry `cookout frobnicate` names no cookout command";
const README = `${ROOT}/README.md`;
const URLS = `${ROOT}/urls.txt`;

function cliReferenceCanaries(): readonly DocsCanary[] {
  const gaps = cliReferenceGaps({
    file: CLI_REFERENCE,
    markdown: readFileSync(CLI_REFERENCE, "utf8"),
    root: cookoutSyntax,
  });
  return [NO_ENTRY, NO_COMMAND].map((code) => ({
    caught: gaps.includes(`${CLI_REFERENCE}: ${code}`),
    code,
    file: CLI_REFERENCE,
    planted: true,
  }));
}

function linkCanaries(): readonly DocsCanary[] {
  const links = linkFailures({ doc: README, terms: new Set() });
  return [
    {
      caught: links.some((failure) => failure.includes(" #no-such-heading ")),
      code: "broken anchor",
      file: README,
      planted: true,
    },
    {
      caught: links.some((failure) => failure.includes(" #planted-heading ")),
      code: "valid anchor",
      file: README,
      planted: false,
    },
  ];
}

function urlCanaries(): readonly DocsCanary[] {
  const readme = new Map([["README.md", readFileSync(README, "utf8")]]);
  const urls = urlFailures({ current: urlsIn(readme), listed: listedUrls(readFileSync(URLS, "utf8")) });
  return [
    {
      caught: urls.some((failure) => failure.includes(" README.md#dropped-heading left ")),
      code: "dropped URL",
      file: URLS,
      planted: true,
    },
  ];
}

function docsCanaries(): readonly DocsCanary[] {
  return [...cliReferenceCanaries(), ...linkCanaries(), ...urlCanaries()];
}

export { docsCanaries };
