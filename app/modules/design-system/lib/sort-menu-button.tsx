import type { ReactNode } from "react";
import { SortIcon } from "./sort-icon.tsx";
import { Trigger } from "@radix-ui/react-dropdown-menu";

interface SortMenuButtonParts {
  readonly label: string;
}

export function SortMenuButton(parts: SortMenuButtonParts): ReactNode {
  return (
    <Trigger asChild>
      <button
        aria-label={parts.label}
        className="rounded-md border p-1 text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:text-foreground"
        title={parts.label}
        type="button"
      >
        <SortIcon />
      </button>
    </Trigger>
  );
}
