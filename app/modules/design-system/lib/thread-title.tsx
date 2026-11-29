import type { ReactNode } from "react";
import { fadedWhen } from "./faded.ts";

interface ThreadTitleParts {
  readonly title: string;
  readonly closed: boolean;
}

export function ThreadTitle(parts: ThreadTitleParts): ReactNode {
  return (
    <h3
      className={`mb-2.5 basis-full text-[17px] leading-snug font-semibold break-words tracking-[-0.01em] ${fadedWhen(parts.closed)}`}
    >
      {parts.title}
    </h3>
  );
}
