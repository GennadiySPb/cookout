import type { LanguageRegistration } from "shiki/core";

interface Grammar {
  readonly default: LanguageRegistration[];
}

type LoadGrammar = () => Promise<Grammar>;

const GRAMMARS: Readonly<Record<string, LoadGrammar>> = {
  css: async () => {
    const grammar: Grammar = await import("shiki/dist/langs/css.mjs");
    return grammar;
  },
  html: async () => {
    const grammar: Grammar = await import("shiki/dist/langs/html.mjs");
    return grammar;
  },
  javascript: async () => {
    const grammar: Grammar = await import("shiki/dist/langs/javascript.mjs");
    return grammar;
  },
  json: async () => {
    const grammar: Grammar = await import("shiki/dist/langs/json.mjs");
    return grammar;
  },
  jsx: async () => {
    const grammar: Grammar = await import("shiki/dist/langs/jsx.mjs");
    return grammar;
  },
  markdown: async () => {
    const grammar: Grammar = await import("shiki/dist/langs/markdown.mjs");
    return grammar;
  },
  python: async () => {
    const grammar: Grammar = await import("shiki/dist/langs/python.mjs");
    return grammar;
  },
  shellscript: async () => {
    const grammar: Grammar = await import("shiki/dist/langs/shellscript.mjs");
    return grammar;
  },
  sql: async () => {
    const grammar: Grammar = await import("shiki/dist/langs/sql.mjs");
    return grammar;
  },
  tsx: async () => {
    const grammar: Grammar = await import("shiki/dist/langs/tsx.mjs");
    return grammar;
  },
  typescript: async () => {
    const grammar: Grammar = await import("shiki/dist/langs/typescript.mjs");
    return grammar;
  },
  yaml: async () => {
    const grammar: Grammar = await import("shiki/dist/langs/yaml.mjs");
    return grammar;
  },
};

async function noGrammar(): Promise<Grammar> {
  const grammar: Grammar = await Promise.resolve({ default: [] });
  return grammar;
}

function grammarOf(language: string): LoadGrammar {
  return GRAMMARS[language] ?? noGrammar;
}

export { grammarOf };
