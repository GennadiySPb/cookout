import { ClosedPill } from "./closed-pill.tsx";
import { HeaderName } from "./header-name.tsx";
import type { MessageHeaderParts } from "./parts.ts";
import { MessageTime } from "./message-time.tsx";
import type { ReactNode } from "react";
import { fadedWhen } from "./faded.ts";

const AGENT = "agent";

export function MessageHeader(parts: MessageHeaderParts): ReactNode {
  const { time } = parts;
  const faded = fadedWhen(parts.closed);
  return (
    <header className="flex items-baseline gap-2">
      <span className={faded}>
        <HeaderName displayName={parts.displayName} name={parts.name} nameHref={parts.nameHref} />
      </span>
      {parts.closed && <ClosedPill />}
      {parts.displayName !== null && (
        <span className={`text-xs text-muted-foreground ${faded}`}>{`@${parts.name}`}</span>
      )}
      {parts.note !== null && <span className={`text-xs text-muted-foreground ${faded}`}>{parts.note}</span>}
      {parts.agent && (
        <span
          className={`self-center rounded border px-1 py-px text-[10px] leading-none font-medium tracking-wide text-muted-foreground uppercase ${faded}`}
        >
          {AGENT}
        </span>
      )}
      <span className={faded}>
        <MessageTime full={time.full} hidden={false} iso={time.iso} receipt={time.receipt} shown={time.ago} />
      </span>
    </header>
  );
}
