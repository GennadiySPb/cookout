import type { HighlighterCore, ThemedToken } from "shiki/core";
import { createCssVariablesTheme, createHighlighterCore } from "shiki/core";
import type { Language } from "./code-grammars.ts";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import { grammarOf } from "./code-grammars.ts";

const THEME = "cookout";
const VARIABLE_PARTS = /^var\(--shiki-(?:token-)?|\)$/gu;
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
  readonly language: Language;
  readonly text: string;
}

const highlighter: Promise<HighlighterCore> = createHighlighterCore({
  engine: createJavaScriptRegexEngine(),
  langs: [],
  themes: [createCssVariablesTheme({ name: THEME, variablePrefix: "--shiki-" })],
});

function kindOf(color: string | undefined): string {
  return String(color).replaceAll(VARIABLE_PARTS, "");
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
  await loaded.loadLanguage(grammarOf(language));
  return placed(loaded.codeToTokensBase(text, { lang: language, theme: THEME }));
}

export { codeTokens };
export type { CodeToken, CodeRequest };
