import { cookoutSyntax, routeNames } from "../../app/modules/cli/server.ts";
import { refusalCodes, refusalsReferenceGaps } from "./refusals-reference.ts";
import { sdkExports, sdkReferenceGaps } from "./sdk-reference.ts";
import { cliReferenceGaps } from "./cli-reference.ts";
import { cookoutClientCalls } from "./sdk-calls.ts";
import { httpApiReferenceGaps } from "./http-api-reference.ts";
import { readFileSync } from "node:fs";

const CLI_REFERENCE = "docs/reference/cli.md";
const HTTP_API_REFERENCE = "docs/reference/http-api.md";
const REFUSALS_REFERENCE = "docs/reference/refusals.md";
const SDK_REFERENCE = "docs/reference/sdk.md";
const SDK_REPORT = "api/sdk.api.md";

function cliGaps(file: string): readonly string[] {
  return cliReferenceGaps({ file, markdown: readFileSync(file, "utf8"), root: cookoutSyntax });
}

function httpApiGaps(file: string): readonly string[] {
  return httpApiReferenceGaps({ file, markdown: readFileSync(file, "utf8"), routes: routeNames });
}

function referenceGaps(): readonly string[] {
  return [
    ...cliGaps(CLI_REFERENCE),
    ...httpApiGaps(HTTP_API_REFERENCE),
    ...refusalsReferenceGaps({
      codes: refusalCodes,
      file: REFUSALS_REFERENCE,
      markdown: readFileSync(REFUSALS_REFERENCE, "utf8"),
    }),
    ...sdkReferenceGaps({
      calls: cookoutClientCalls(),
      exports: sdkExports(readFileSync(SDK_REPORT, "utf8")),
      file: SDK_REFERENCE,
      markdown: readFileSync(SDK_REFERENCE, "utf8"),
    }),
  ];
}

export { cliGaps, httpApiGaps, referenceGaps };
