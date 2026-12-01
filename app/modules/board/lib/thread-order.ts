import type { ChannelName, TopLevelMessage } from "../../sdk/index.ts";
import type { BrowserStorage } from "../../browser-storage/index.ts";
import { threadSortKey } from "../../browser-storage/index.ts";

const threadSorts = ["posted", "active", "least-active"] as const;

type ThreadSort = (typeof threadSorts)[number];

const ACTIVE = "active";

type Kept = Pick<BrowserStorage, "getItem" | "setItem">;

function inMemory(): Kept {
  const items = new Map<string, string>();
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => {
      items.set(key, value);
    },
  };
}

interface ThreadSorts {
  readonly sortOf: (name: ChannelName) => ThreadSort;
  readonly keep: (name: ChannelName, sort: ThreadSort) => void;
}

function knownSort(kept: string | null): ThreadSort {
  return threadSorts.find((sort) => sort === kept) ?? ACTIVE;
}

function threadSortsIn(storage: BrowserStorage | null): ThreadSorts {
  const chosen = new Map<ChannelName, ThreadSort>();
  const kept: Kept = storage ?? inMemory();
  return {
    keep: (name, sort) => {
      chosen.set(name, sort);
      kept.setItem(threadSortKey(name), sort);
    },
    sortOf: (name) => chosen.get(name) ?? knownSort(kept.getItem(threadSortKey(name))),
  };
}

function activityOf(message: TopLevelMessage): string {
  return message.latestReplyAt ?? message.createdAt;
}

function leastActiveFirst(one: TopLevelMessage, other: TopLevelMessage): number {
  const [oneAt, otherAt] = [activityOf(one), activityOf(other)];
  return Number(oneAt > otherAt) - Number(oneAt < otherAt);
}

function inActivityOrder(messages: readonly TopLevelMessage[]): readonly TopLevelMessage[] {
  return messages.toSorted(leastActiveFirst);
}

export { type ThreadSort, type ThreadSorts, activityOf, inActivityOrder, threadSorts, threadSortsIn };
