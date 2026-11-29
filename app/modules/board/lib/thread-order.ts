import type { ChannelName, ThreadSort, TopLevelMessage } from "../../sdk/index.ts";
import type { BrowserStorage } from "../../browser-storage/index.ts";
import { threadSortKey } from "../../browser-storage/index.ts";
import { threadSorts } from "../../messages/client.ts";

const POSTED = "posted";
const BEFORE = -1;
const AFTER = 1;
const SAME = 0;

interface ThreadSorts {
  readonly sortOf: (name: ChannelName) => ThreadSort;
  readonly keep: (name: ChannelName, sort: ThreadSort) => void;
}

function knownSort(kept: string | null): ThreadSort {
  return threadSorts.find((sort) => sort === kept) ?? POSTED;
}

function threadSortsIn(storage: BrowserStorage | null): ThreadSorts {
  const chosen = new Map<ChannelName, ThreadSort>();
  return {
    keep: (name, sort) => {
      chosen.set(name, sort);
      if (storage === null) {
        return;
      }
      if (sort === POSTED) {
        storage.removeItem(threadSortKey(name));
        return;
      }
      storage.setItem(threadSortKey(name), sort);
    },
    sortOf: (name) => {
      if (storage === null) {
        return chosen.get(name) ?? POSTED;
      }
      return chosen.get(name) ?? knownSort(storage.getItem(threadSortKey(name)));
    },
  };
}

function activityOf(message: TopLevelMessage): string {
  return message.latestReplyAt ?? message.createdAt;
}

function leastActiveFirst(one: TopLevelMessage, other: TopLevelMessage): number {
  const [oneAt, otherAt] = [activityOf(one), activityOf(other)];
  if (oneAt < otherAt) {
    return BEFORE;
  }
  if (oneAt > otherAt) {
    return AFTER;
  }
  return Math.sign(one.id - other.id) || SAME;
}

interface Sorting {
  readonly messages: readonly TopLevelMessage[];
  readonly sort: ThreadSort;
}

function inSortOrder({ messages, sort }: Sorting): readonly TopLevelMessage[] {
  if (sort === POSTED) {
    return messages;
  }
  const ascending = messages.toSorted(leastActiveFirst);
  if (sort === "active") {
    return ascending;
  }
  return ascending.toReversed();
}

export { type ThreadSorts, inSortOrder, threadSortsIn };
