import type { CookoutClient, CookoutEvent, MessageId } from "../../sdk/index.ts";
import type { Live, MemoryStorage } from "../../testing/web.ts";
import { expect, it, vi } from "vitest";
import { feedOf, idOf, postedIn } from "./feed.ts";
import { fireEvent, screen, within } from "@testing-library/react";
import type { Posted } from "./feed.ts";
import { answering } from "./answering.ts";
import { inPane } from "./regions.ts";
import { memoryStorage } from "../../testing/web.ts";
import { openAt } from "./render.tsx";
import { pressed } from "./menus.ts";
import { watched } from "./watched.ts";

const SORT = "Sort threads";
const SORTS = ["Posted", "Recently active", "Least recently active"] as const;

type Checked = readonly (readonly [string, string | null])[];

interface SortOpening {
  readonly channel: string;
  readonly reader: CookoutClient;
  readonly storage?: MemoryStorage;
  readonly live?: Live;
}

async function sortOpened({ channel, live, reader, storage = memoryStorage() }: SortOpening): Promise<() => void> {
  const { answered, client } = answering(reader);
  const close = openAt({ client, hash: `#/channels/${channel}`, storage, ...(live && { live }) });
  await answered("listMessages");
  return close;
}

async function sortButton(): Promise<HTMLElement> {
  const button = await inPane().findByRole("button", { name: SORT });
  return button;
}

async function sortsChecked(): Promise<Checked> {
  const button = await sortButton();
  pressed(() => button);
  const menu = await screen.findByRole("menu");
  const checked = SORTS.map(
    (sort) => [sort, within(menu).getByRole("menuitemradio", { name: sort }).getAttribute("aria-checked")] as const,
  );
  fireEvent.keyDown(menu, { key: "Escape" });
  return checked;
}

async function sortedBy(sort: (typeof SORTS)[number]): Promise<void> {
  const button = await sortButton();
  pressed(() => button);
  fireEvent.click(await screen.findByRole("menuitemradio", { name: sort }));
}

async function feedShows(texts: readonly string[], shown: readonly string[]): Promise<void> {
  await vi.waitFor(async () => {
    await expect(feedOf(texts)).resolves.toStrictEqual(shown);
  });
}

interface Replying {
  readonly posted: Posted;
  readonly to: string;
}

async function repliedTo({ posted, to }: Replying): Promise<MessageId> {
  const replyTo = idOf({ posted, text: to });
  const { message } = await posted.poster.createMessage({ channel: posted.channel, replyTo, text: `Re: ${to}` });
  return message.id;
}

async function sortsInTurn(texts: readonly string[]): Promise<void> {
  await feedShows(texts, ["Older.", "Newer."]);
  await sortedBy("Least recently active");
  await feedShows(texts, ["Older.", "Newer."]);
  await sortedBy("Recently active");
  await feedShows(texts, ["Newer.", "Older."]);
}

interface Reopening {
  readonly sorted: Posted;
  readonly storage: MemoryStorage;
  readonly texts: readonly string[];
}

async function sortsReopened({ sorted, storage, texts }: Reopening): Promise<Checked> {
  const closeFirst = await sortOpened({ ...sorted, storage });
  await sortedBy("Recently active");
  await feedShows(texts, ["Newer.", "Older."]);
  closeFirst();
  const closeAgain = await sortOpened({ ...sorted, storage });
  await feedShows(texts, ["Newer.", "Older."]);
  const again = await sortsChecked();
  closeAgain();
  return again;
}

interface Seeding {
  readonly channel: string;
  readonly texts: readonly string[];
}

async function olderRepliedIn({ channel, texts }: Seeding): Promise<Posted> {
  const posted = await postedIn({ channel, closed: [], texts });
  await repliedTo({ posted, to: "Older." });
  return posted;
}

interface LiveSort {
  readonly heard: ReturnType<typeof watched>["heard"];
  readonly close: () => Promise<void>;
}

async function liveSortOpened(posted: Posted): Promise<LiveSort> {
  const { heard, live, stream } = watched(posted.reader);
  const closePage = await sortOpened({ ...posted, live });
  const events = await stream;
  return {
    close: async () => {
      closePage();
      await events.close();
    },
    heard,
  };
}

function isMessage(id: MessageId): (event: CookoutEvent) => boolean {
  return (event) => event.type === "message" && event.message.id === id;
}

it("the Sort threads icon sits just before Subscribe in a channel's header, its menu checking Posted", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const posted = await postedIn({ channel: "web-sort-header", closed: [], texts: ["One."] });
  const close = await sortOpened(posted);
  const button = await sortButton();

  expect([
    button.getAttribute("title"),
    button.nextElementSibling === inPane().getByRole("button", { name: "Subscribed" }),
  ]).toStrictEqual([SORT, true]);
  await expect(sortsChecked()).resolves.toStrictEqual([
    ["Posted", "true"],
    ["Recently active", "false"],
    ["Least recently active", "false"],
  ]);

  close();
});

it("the menu sorts the threads by their latest activity, and a live reply moves its thread in Recently active", {
  timeout: 10_000,
}, async () => {
  expect.hasAssertions();

  const texts = ["Older.", "Newer."];
  const posted = await olderRepliedIn({ channel: "web-sort-order", texts });
  const { close, heard } = await liveSortOpened(posted);
  await sortsInTurn(texts);
  await heard(isMessage(await repliedTo({ posted, to: "Newer." })));

  await feedShows(texts, ["Older.", "Newer."]);

  await expect(sortsChecked()).resolves.toContainEqual(["Recently active", "true"]);

  await close();
});

it("the chosen sort survives a reload in this browser, for that channel only", { timeout: 10_000 }, async () => {
  expect.hasAssertions();

  const texts = ["Older.", "Newer."];
  const sorted = await olderRepliedIn({ channel: "web-sort-kept", texts });
  const other = await olderRepliedIn({ channel: "web-sort-kept-other", texts });
  const storage = memoryStorage();
  const again = await sortsReopened({ sorted, storage, texts });
  const closeOther = await sortOpened({ channel: other.channel, reader: sorted.reader, storage });
  await feedShows(texts, ["Older.", "Newer."]);

  expect([again, await sortsChecked()]).toStrictEqual([
    [
      ["Posted", "false"],
      ["Recently active", "true"],
      ["Least recently active", "false"],
    ],
    [
      ["Posted", "true"],
      ["Recently active", "false"],
      ["Least recently active", "false"],
    ],
  ]);

  closeOther();
});

it("closed threads still fold away, in runs that follow the sort", { timeout: 10_000 }, async () => {
  expect.hasAssertions();

  const texts = ["Done a.", "Open one.", "Done b."];
  const posted = await postedIn({ channel: "web-sort-folds", closed: ["Done a.", "Done b."], texts });
  await repliedTo({ posted, to: "Open one." });
  const close = await sortOpened(posted);
  await feedShows(texts, ["<1 closed thread>", "Open one.", "<1 closed thread>"]);
  await sortedBy("Recently active");

  await feedShows(texts, ["<2 closed threads>", "Open one."]);

  close();
});
