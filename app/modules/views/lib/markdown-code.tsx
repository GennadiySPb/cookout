import { DiffCode } from "./diff-code.tsx";
import { HighlightedCode } from "./highlighted-code.tsx";
import type { ReactNode } from "react";

interface MarkdownCodeProps {
  readonly className?: string | undefined;
  readonly children?: ReactNode | undefined;
  readonly "data-language"?: string | undefined;
  readonly "data-wrap"?: string | undefined;
}

export function MarkdownCode(props: MarkdownCodeProps): ReactNode {
  const { children } = props;
  const language = props["data-language"] ?? "";
  if (language === "" || typeof children !== "string") {
    return (
      <code className={props.className} data-wrap={props["data-wrap"]}>
        {children}
      </code>
    );
  }
  if (language === "diff") {
    return <DiffCode text={children} />;
  }
  return <HighlightedCode language={language} text={children} />;
}
