const ONE_SCREEN = "100% 0px";
const SCROLLS = new Set(["auto", "scroll"]);

type Seen = readonly Readonly<Pick<IntersectionObserverEntry, "isIntersecting">>[];

interface NearEnd {
  readonly end: string;
  readonly onNear: () => void;
}

function endOf(end: string): HTMLElement | null {
  return globalThis.document.querySelector<HTMLElement>(`[id="${end}"]`);
}

function scrollerAbove(end: string): Element | null {
  let parent = endOf(end);
  while (parent !== null) {
    parent = parent.parentElement;
    if (parent !== null && SCROLLS.has(globalThis.getComputedStyle(parent).overflowY)) {
      return parent;
    }
  }
  return null;
}

function observerOf({ end, onNear }: NearEnd): IntersectionObserver | null {
  const shown = endOf(end);
  if (shown === null || typeof globalThis.IntersectionObserver !== "function") {
    return null;
  }
  const observer = new globalThis.IntersectionObserver(
    (entries: Seen) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        onNear();
      }
    },
    { root: scrollerAbove(end), rootMargin: ONE_SCREEN },
  );
  observer.observe(shown);
  return observer;
}

function watchNearEnd(nearEnd: NearEnd): () => void {
  const observer = observerOf(nearEnd);
  return () => {
    if (observer !== null) {
      observer.disconnect();
    }
  };
}

export { watchNearEnd };
