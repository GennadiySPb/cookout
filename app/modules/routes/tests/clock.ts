import { onTestFinished, vi } from "vitest";
import { openAt } from "./render.tsx";
import { stillReading } from "./reading-defaults.ts";

type Opening = Parameters<typeof openAt>[number];

const ONE_MILLISECOND = 1;

export function clockStopped(): void {
  vi.useFakeTimers({ toFake: ["Date"] });
  onTestFinished(() => {
    vi.useRealTimers();
  });
}

export function clockTickingOnEveryRead(): void {
  let now = globalThis.Date.now();
  const reads = vi.spyOn(globalThis.Date, "now").mockImplementation(() => {
    now += ONE_MILLISECOND;
    return now;
  });
  onTestFinished(() => {
    reads.mockRestore();
  });
}

export function clockStoppedAt(moment: string): void {
  clockStopped();
  vi.setSystemTime(moment);
}

export function openWithClockStopped(opening: Opening): () => void {
  clockStopped();
  return openAt({ reading: stillReading(), ...opening });
}
