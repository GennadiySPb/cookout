import type { CodeRequest, CodeToken } from "./code-highlighter.ts";
import { useEffect, useState } from "react";

interface Highlighted extends CodeRequest {
  readonly tokens: readonly CodeToken[];
}

interface Showing {
  readonly request: CodeRequest;
  readonly isShown: () => boolean;
  readonly show: (highlighted: Highlighted) => void;
}

async function tokensOf(request: CodeRequest): Promise<readonly CodeToken[] | null> {
  try {
    const { codeTokens } = await import("./code-highlighter.ts");
    return await codeTokens(request);
  } catch {
    return null;
  }
}

async function highlightWhenLoaded({ isShown, request, show }: Showing): Promise<void> {
  const tokens = await tokensOf(request);
  if (tokens !== null && isShown()) {
    show({ ...request, tokens });
  }
}

function useCodeTokens(request: CodeRequest): readonly CodeToken[] | null {
  const { language, text } = request;
  const [highlighted, setHighlighted] = useState<Highlighted | null>(null);
  useEffect(() => {
    let loading: Promise<void> | null = null;
    loading = highlightWhenLoaded({
      isShown: () => loading !== null,
      request: { language, text },
      show: setHighlighted,
    });
    return (): void => {
      loading = null;
    };
  }, [language, text]);
  if (highlighted === null || highlighted.language !== language || highlighted.text !== text) {
    return null;
  }
  return highlighted.tokens;
}

export { useCodeTokens };
