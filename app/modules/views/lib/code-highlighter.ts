import type { HighlighterCore, ThemedToken } from "shiki/core";
import { createCssVariablesTheme, createHighlighterCore } from "shiki/core";
import { GRAMMARS } from "./code-grammars.ts";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

const THEME = "cookout";
const VARIABLE = /^var\(--shiki-(?:token-)?(?<name>[a-z-]+)\)$/u;
const LINE_BREAK = "\n";
const PLAIN = "foreground";
const START = 0;

type ShikiLine = readonly Readonly<Pick<ThemedToken, "color" | "content">>[];

interface CodeToken {
  readonly at: number;
  readonly content: string;
  readonly kind: string;
}

interface CodeRequest {
  readonly language: string;
  readonly text: string;
}

const highlighter: Promise<HighlighterCore> = createHighlighterCore({
  engine: createJavaScriptRegexEngine(),
  langs: [],
  themes: [createCssVariablesTheme({ name: THEME, variablePrefix: "--shiki-" })],
});

function kindOf(color: string | undefined): string {
  const found = VARIABLE.exec(color ?? "");
  if (found === null) {
    return PLAIN;
  }
  const { name = PLAIN } = found.groups ?? {};
  return name;
}

function placed(lines: readonly ShikiLine[]): readonly CodeToken[] {
  const tokens: CodeToken[] = [];
  let at = START;
  for (const [index, line] of lines.entries()) {
    if (index > START) {
      tokens.push({ at, content: LINE_BREAK, kind: PLAIN });
      at += LINE_BREAK.length;
    }
    for (const token of line) {
      tokens.push({ at, content: token.content, kind: kindOf(token.color) });
      at += token.content.length;
    }
  }
  return tokens;
}

async function codeTokens({ language, text }: CodeRequest): Promise<readonly CodeToken[]> {
  const loaded = await highlighter;
  const grammar = GRAMMARS[language];
  if (typeof grammar !== "function") {
    return [{ at: START, content: text, kind: PLAIN }];
  }
  await loaded.loadLanguage(grammar);
  return placed(loaded.codeToTokensBase(text, { lang: language, theme: THEME }));
}

export { codeTokens };
export type { CodeToken, CodeRequest };
