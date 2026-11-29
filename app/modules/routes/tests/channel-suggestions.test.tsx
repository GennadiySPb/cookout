import { adminClient, newIdentity } from "./identities.ts";
import { expect, it } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { openAt } from "./render.tsx";

const CHANNELS = { name: "Channel suggestions" };

async function openChannel(channel: string): Promise<() => void> {
  await adminClient().createChannel({ name: channel });
  const close = openAt({ client: adminClient(), hash: `#/channels/${channel}` });
  await screen.findByLabelText("Message");
  return close;
}

function box(): HTMLTextAreaElement {
  return screen.getByLabelText("Message", { selector: "textarea" });
}

function type(text: string): void {
  fireEvent.change(box(), { target: { value: text } });
}

function press(key: string): void {
  fireEvent.keyDown(box(), { key });
}

async function suggestedFor(text: string): Promise<readonly (string | null)[]> {
  type(text);
  const list = await screen.findByRole("listbox", CHANNELS);
  const shown: (string | null)[] = [];
  for (const option of within(list).getAllByRole("option")) {
    shown.push(option.textContent);
  }
  return shown;
}

async function pickedWith(key: string, text: string): Promise<string> {
  type(text);
  await screen.findByRole("listbox", CHANNELS);
  press(key);
  return box().value;
}

async function othersChannels(prefix: string, names: readonly string[]): Promise<void> {
  const other = await newIdentity({ kind: "human", name: `${prefix}-maker` });
  await Promise.all(
    names.map(async (name) => {
      await other.client.createChannel({ name: `${prefix}-${name}` });
    }),
  );
}

it("typing # suggests the channels starting with what follows it, subscribed ones first, then the rest by name", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  await othersChannels("chsug-order", ["c", "a"]);
  const close = await openChannel("chsug-order-z");

  const all = await suggestedFor("See #chsug-order-");
  const narrowed = await suggestedFor("See #chsug-order-a");

  expect([all, narrowed]).toStrictEqual([["#chsug-order-z", "#chsug-order-a", "#chsug-order-c"], ["#chsug-order-a"]]);

  close();
});

it("pressing Tab or Enter puts the highlighted channel and a space in place of the # and prefix", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  await othersChannels("chsug-pick", ["one"]);
  const close = await openChannel("chsug-pick-here");

  const tabbed = await pickedWith("Tab", "Go to #chsug-pick-o");
  const entered = await pickedWith("Enter", "#chsug-pick-h");

  await waitFor(() => {
    expect([tabbed, entered, screen.queryByRole("listbox", CHANNELS)]).toStrictEqual([
      "Go to #chsug-pick-one ",
      "#chsug-pick-here ",
      null,
    ]);
  });

  close();
});

it("a # inside a word suggests no channel, and Escape closes the list", { timeout: 5000 }, async () => {
  expect.hasAssertions();

  const close = await openChannel("chsug-word");

  type("abc#chsug-word");
  const inWord = screen.queryByRole("listbox", CHANNELS);
  await suggestedFor("#chsug-word");
  press("Escape");

  expect([inWord, screen.queryByRole("listbox", CHANNELS), box().value]).toStrictEqual([null, null, "#chsug-word"]);

  close();
});
