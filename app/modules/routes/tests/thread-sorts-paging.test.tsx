import { expect, it } from "vitest";
import { feedShows, olderRepliedIn, sortOpened, sortedBy } from "./thread-sorting.ts";
import { fireEvent } from "@testing-library/react";
import { inPane } from "./regions.ts";
import { openAt } from "./render.tsx";

it("the Load older messages button loads the next less active threads", {
  timeout: 10_000,
}, async () => {
  expect.hasAssertions();

  const texts = ["Older.", "Newer."];
  const posted = await olderRepliedIn({ channel: "web-sort-older", texts });
  const close = await sortOpened({ ...posted, pageSize: 1 });
  await feedShows({ shown: ["Older."], texts });
  fireEvent.click(await inPane().findByRole("button", { name: "Load older messages" }));

  await feedShows({ shown: ["Newer.", "Older."], texts });

  close();
});

it("with no browser storage a channel still lists its threads by their latest activity", {
  timeout: 10_000,
}, async () => {
  expect.hasAssertions();

  const texts = ["Older.", "Newer."];
  const posted = await olderRepliedIn({ channel: "web-sort-unkept", texts });
  const close = openAt({ client: posted.reader, hash: `#/channels/${posted.channel}` });
  await sortedBy("Posted");

  await feedShows({ shown: ["Newer.", "Older."], texts });

  close();
});
