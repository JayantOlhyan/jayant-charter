"use client";

import { useEffect, useRef, type RefObject } from "react";

interface UseModalFocusOptions {
  isOpen: boolean;
  containerRef: RefObject<HTMLElement | null>;
  initialFocusRef?: RefObject<HTMLElement | null>;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

function getVisibleFocusableElements(container: HTMLElement): HTMLElement[] {
  const nodes = Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
  );
  return nodes.filter((el) => {
    if (el.hasAttribute("inert")) return false;
    if (el.getAttribute("aria-hidden") === "true") return false;
    return el.getClientRects().length > 0;
  });
}

/**
 * Accessible modal dialog focus containment:
 * - Marks top-level background landmarks (`header`, `main#main-content`, `footer`) inert
 *   whenever they do not contain the modal container.
 * - Moves initial focus into the dialog and traps Tab / Shift+Tab inside it.
 * - Closes on Escape and restores focus to the triggering element upon dismissal.
 */
export function useModalFocus({
  isOpen,
  containerRef,
  initialFocusRef,
  onClose,
}: UseModalFocusOptions) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const previousActive = document.activeElement as HTMLElement | null;
    const container = containerRef.current;

    const inertRecords: Array<{ el: HTMLElement; prevInert: boolean }> = [];
    if (container) {
      const landmarks = document.querySelectorAll<HTMLElement>(
        "header, main#main-content, footer"
      );
      for (const el of landmarks) {
        if (!el.contains(container)) {
          inertRecords.push({ el, prevInert: el.inert });
          el.inert = true;
        }
      }
    }

    const rafFocus = window.requestAnimationFrame(() => {
      const target = initialFocusRef?.current;
      if (target && target.isConnected) {
        target.focus();
        return;
      }
      if (container) {
        const focusables = getVisibleFocusableElements(container);
        if (focusables[0]) {
          focusables[0].focus();
        } else {
          if (!container.hasAttribute("tabindex")) {
            container.setAttribute("tabindex", "-1");
          }
          container.focus();
        }
      }
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }

      if (e.key !== "Tab" || !container) return;
      const focusables = getVisibleFocusableElements(container);
      if (focusables.length === 0) {
        e.preventDefault();
        container.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (!active || active === first || !container.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !container.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.cancelAnimationFrame(rafFocus);
      document.removeEventListener("keydown", onKeyDown);
      for (const record of inertRecords) {
        record.el.inert = record.prevInert;
      }
      if (previousActive && previousActive.isConnected) {
        previousActive.focus();
      }
    };
  }, [isOpen, containerRef, initialFocusRef]);
}
