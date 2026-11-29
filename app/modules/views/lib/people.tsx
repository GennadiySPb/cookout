import { Pane, PaneHeader } from "../../design-system/layout.tsx";
import { active, countsOf, named, ofKind, pageOf } from "./people-filters.ts";
import { routeAt, usePeopleControls } from "./use-people-controls.ts";
import type { Identities } from "../../composer/index.ts";
import type { IdentityName } from "../../sdk/index.ts";
import type { Keymap } from "../../keymap/index.ts";
import type { Layout } from "../../layout/index.ts";
import { PeopleRows } from "./people-rows.tsx";
import { PeopleToolbar } from "./people-toolbar.tsx";
import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

const TEXT = { title: "People & agents" } as const;

interface PeopleProps {
  readonly identities: Identities;
  readonly keymap: Keymap;
  readonly layout: Layout;
  readonly me: IdentityName;
  readonly open: IdentityName | null;
  readonly page: number;
}

export function PeopleView(props: PeopleProps): ReactNode {
  const { layout, me, open } = props;
  const everyone = useSyncExternalStore(props.identities.subscribe, props.identities.snapshot);
  const state = useSyncExternalStore(layout.subscribe, layout.snapshot);
  const listed = active({ listed: everyone, showDeactivated: state.showDeactivated });
  const matching = named({ filter: state.identityFilter, listed });
  const shown = pageOf({ asked: props.page, shown: ofKind({ kind: state.identityKind, listed: matching, me }) });
  const controls = usePeopleControls({ layout, open, page: props.page });
  return (
    <Pane>
      <PaneHeader description={`${String(listed.length)} identities`} sans title={TEXT.title} />
      <PeopleToolbar
        controls={controls}
        counts={countsOf({ listed: matching, me })}
        filter={state.identityFilter}
        kind={state.identityKind}
        showDeactivated={state.showDeactivated}
        shown={shown}
      />
      <PeopleRows
        keymap={props.keymap}
        listed={everyone}
        me={me}
        open={open}
        route={routeAt({ open, page: shown.page })}
        shown={shown.rows}
      />
    </Pane>
  );
}
