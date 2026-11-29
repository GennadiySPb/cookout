import type { CodeRequest, CodeToken } from "./code-highlighter.ts";
import { useEffect, useState } from "react";

interface Highlighted extends CodeRequest {
  readonly tokens: readonly CodeToken[];
}

type Show = (highlighted: Highlighted) => void;

let highlighting = Promise.resolve();

async function tokensOf(request: CodeRequest): Promise<readonly CodeToken[] | null> {
  try {
    const { codeTokens } = await import("./code-highlighter.ts");
    return await codeTokens(request);
  } catch {
    return null;
  }
}

async function highlightAfter(previous: Promise<void>, request: CodeRequest, show: Show): Promise<void> {
  await previous;
  const tokens = await tokensOf(request);
  if (tokens !== null) {
    show({ ...request, tokens });
  }
}

function useCodeTokens(request: CodeRequest): readonly CodeToken[] | null {
  const { language, text } = request;
  const [highlighted, setHighlighted] = useState<Highlighted | null>(null);
  useEffect(() => {
    highlighting = highlightAfter(highlighting, { language, text }, setHighlighted);
  }, [language, text]);
  if (highlighted === null || highlighted.language !== language || highlighted.text !== text) {
    return null;
  }
  return highlighted.tokens;
}

export { useCodeTokens };
