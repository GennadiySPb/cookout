import type { DisplayToggles, Layout } from "../../layout/index.ts";
import { DisplayToggleList } from "./display-toggle-list.tsx";
import { PageSection } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import type { SettingsSection } from "../../paths/index.ts";
import { ThemeChoice } from "./theme-choice.tsx";
import { hrefOf } from "../../paths/index.ts";

const TEXT = { display: "Display", theme: "Theme" } as const;

interface ThemeAndDisplaySectionsProps {
  readonly displayToggles: DisplayToggles;
  readonly layout: Layout;
  readonly section: SettingsSection | null;
}

export function ThemeAndDisplaySections(props: ThemeAndDisplaySectionsProps): ReactNode {
  const { section } = props;
  return (
    <>
      <PageSection
        focused={section === "theme"}
        href={hrefOf({ name: "settings", section: "theme" })}
        label={TEXT.theme}
      >
        <ThemeChoice layout={props.layout} />
      </PageSection>
      <PageSection
        focused={section === "display"}
        href={hrefOf({ name: "settings", section: "display" })}
        label={TEXT.display}
      >
        <DisplayToggleList displayToggles={props.displayToggles} />
      </PageSection>
    </>
  );
}
