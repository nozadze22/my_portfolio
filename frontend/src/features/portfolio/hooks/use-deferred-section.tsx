"use client";

import { useRouterState } from "@tanstack/react-router";
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

/** Load slightly early below the fold; the top inset ignores a section ending at the viewport edge. */
const PRELOAD_MARGIN = "-2px 0px 300px 0px";
const JUMP_SETTLE_MS = 500;
const JUMP_EVENT = "deferred-section-jump";

type JumpState = { target: string; until: number } | null;

const DeferredSectionsContext = createContext<{
  ready: boolean;
  jump: RefObject<JumpState>;
}>({ ready: true, jump: { current: null } });

function sectionHash(href: string) {
  const url = new URL(href, window.location.href);
  return url.pathname === "/" ? url.hash.slice(1) : "";
}

/**
 * Coordinates deferred sections on the home page. During an anchor jump only
 * the target section loads, so the sections in between stay idle.
 */
export function DeferredSectionsProvider({ ready, children }: { ready: boolean; children: ReactNode }) {
  const jump = useRef<JumpState>(null);
  const value = useMemo(() => ({ ready, jump }), [ready]);

  useEffect(() => {
    let pinned: HTMLElement | null = null;

    // Keep the target in place while neighbouring sections load and change height.
    const resize = new ResizeObserver(() => {
      pinned?.scrollIntoView({ behavior: "instant", block: "start" });
    });

    function release() {
      pinned = null;
      resize.disconnect();
    }

    function jumpTo(target: string) {
      const element = target ? document.getElementById(target) : null;
      if (!element) return;
      release();
      jump.current = { target, until: performance.now() + JUMP_SETTLE_MS };
      window.dispatchEvent(new CustomEvent(JUMP_EVENT, { detail: target }));
      element.scrollIntoView({ behavior: "instant", block: "start" });
      pinned = element;
      if (element.parentElement) resize.observe(element.parentElement);
    }

    if (ready) jumpTo(sectionHash(window.location.href));

    function onClick(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a[href*='#']") : null;
      if (link instanceof HTMLAnchorElement) jumpTo(sectionHash(link.href));
    }

    const releaseEvents = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    document.addEventListener("click", onClick, true);
    releaseEvents.forEach((name) => window.addEventListener(name, release, { passive: true }));
    return () => {
      release();
      document.removeEventListener("click", onClick, true);
      releaseEvents.forEach((name) => window.removeEventListener(name, release));
    };
  }, [ready]);

  return <DeferredSectionsContext.Provider value={value}>{children}</DeferredSectionsContext.Provider>;
}

/** Becomes active once the section nears the viewport or is targeted by an anchor. */
export function useDeferredSection<T extends HTMLElement>(id: string) {
  const ref = useRef<T>(null);
  const [active, setActive] = useState(false);
  const { ready, jump } = useContext(DeferredSectionsContext);
  const targeted = useRouterState({ select: (s) => s.location.hash.replace(/^#/, "") === id });

  if (targeted && !active) setActive(true);

  useEffect(() => {
    const element = ref.current;
    if (active || !ready || !element) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let intersecting = false;

    function check() {
      clearTimeout(timer);
      if (!intersecting) return;
      const current = jump.current;
      const remaining = current && current.target !== id ? current.until - performance.now() : 0;
      if (remaining > 0) {
        timer = setTimeout(check, remaining);
        return;
      }
      setActive(true);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        intersecting = entry.isIntersecting;
        check();
      },
      { rootMargin: PRELOAD_MARGIN },
    );
    observer.observe(element);

    function onJump(event: Event) {
      if ((event as CustomEvent<string>).detail === id) setActive(true);
    }
    window.addEventListener(JUMP_EVENT, onJump);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener(JUMP_EVENT, onJump);
    };
  }, [active, ready, jump, id]);

  return { ref, active: active || targeted };
}
