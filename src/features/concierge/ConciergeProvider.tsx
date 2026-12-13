"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import type { PublicCatalogueAircraft } from "@/lib/aircraft-catalogue";
import { createEmptyTripState } from "@/lib/concierge/parser";
import { evaluateConciergeTurn } from "@/lib/concierge/engine";
import type {
  ConciergeSceneCommand,
  ConciergeTripState,
  ConciergeTurnEntry,
} from "@/lib/concierge/types";
import { JayantConciergeDrawer } from "./JayantConciergeDrawer";

const SESSION_KEY = "jc_concierge_session_v1";

interface OpenConciergeOptions {
  aircraftSlug?: string | null;
  initialPrompt?: string;
}

interface ConciergeContextValue {
  open: boolean;
  openConcierge: (opts?: OpenConciergeOptions) => void;
  closeConcierge: () => void;
  currentAircraftSlug: string | null;
  trip: ConciergeTripState;
  turns: ConciergeTurnEntry[];
  submitPrompt: (text: string) => void;
  updateTripDirectly: (updater: (prev: ConciergeTripState) => ConciergeTripState) => void;
  clearSession: () => void;
}

const ConciergeContext = createContext<ConciergeContextValue>({
  open: false,
  openConcierge: () => {},
  closeConcierge: () => {},
  currentAircraftSlug: null,
  trip: createEmptyTripState(),
  turns: [],
  submitPrompt: () => {},
  updateTripDirectly: () => {},
  clearSession: () => {},
});

export function useConcierge() {
  return useContext(ConciergeContext);
}

export function ConciergeProvider({
  catalogue,
  children,
}: {
  catalogue: PublicCatalogueAircraft[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const routeAircraftSlug = pathname.startsWith("/fleet/")
    ? pathname.replace("/fleet/", "").split("/")[0] || null
    : null;

  const [open, setOpen] = useState(false);
  const [explicitSlug, setExplicitSlug] = useState<string | null>(null);
  const [trip, setTrip] = useState<ConciergeTripState>(() =>
    createEmptyTripState()
  );
  const [turns, setTurns] = useState<ConciergeTurnEntry[]>([]);

  const currentAircraftSlug = explicitSlug ?? routeAircraftSlug;

  // Hydrate session memory from sessionStorage (zero network)
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(SESSION_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        trip?: ConciergeTripState;
        turns?: ConciergeTurnEntry[];
      };
      if (parsed.trip) setTrip(parsed.trip);
      if (Array.isArray(parsed.turns)) setTurns(parsed.turns);
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistSession = useCallback(
    (nextTrip: ConciergeTripState, nextTurns: ConciergeTurnEntry[]) => {
      try {
        window.sessionStorage.setItem(
          SESSION_KEY,
          JSON.stringify({ trip: nextTrip, turns: nextTurns })
        );
      } catch {
        // ignore storage errors
      }
    },
    []
  );

  const dispatchSceneCommand = useCallback(
    (cmd: ConciergeSceneCommand, targetSlug: string | null) => {
      if (!targetSlug) return;
      if (pathname === `/fleet/${targetSlug}`) {
        window.dispatchEvent(
          new CustomEvent("jc:aircraft-scene", {
            detail: { scene: cmd.scene, focus: cmd.focus },
          })
        );
        setOpen(false);
      } else {
        const params = new URLSearchParams();
        params.set("scene", cmd.scene);
        if (cmd.focus) params.set("focus", cmd.focus);
        setOpen(false);
        router.push(`/fleet/${targetSlug}?${params.toString()}`);
      }
    },
    [pathname, router]
  );

  const submitPrompt = useCallback(
    (rawText: string, overrideSlug?: string | null) => {
      const text = rawText.trim();
      if (!text) return;
      const activeSlug = overrideSlug ?? currentAircraftSlug;
      const response = evaluateConciergeTurn({
        input: text,
        previousTrip: trip,
        catalogue,
        currentAircraftSlug: activeSlug,
      });

      const entry: ConciergeTurnEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        userText: text,
        response,
      };
      const nextTurns = [...turns, entry];
      setTrip(response.trip);
      setTurns(nextTurns);
      persistSession(response.trip, nextTurns);

      if (response.sceneCommand && activeSlug) {
        dispatchSceneCommand(response.sceneCommand, activeSlug);
      }
    },
    [catalogue, currentAircraftSlug, dispatchSceneCommand, persistSession, trip, turns]
  );

  const updateTripDirectly = useCallback(
    (updater: (prev: ConciergeTripState) => ConciergeTripState) => {
      const updated = updater(trip);
      const summaryParts: string[] = [];
      if (updated.legs.length > 0) {
        summaryParts.push(
          updated.legs.map((l) => `${l.fromRaw} to ${l.toRaw}`).join(" to ")
        );
      }
      if (updated.totalPassengers) {
        summaryParts.push(`${updated.totalPassengers} passengers`);
      }
      if (updated.bags !== null) {
        summaryParts.push(`${updated.bags} bags`);
      }
      const syntheticPrompt =
        summaryParts.length > 0
          ? `update ${summaryParts.join(", ")}`
          : "clarify";

      const response = evaluateConciergeTurn({
        input: syntheticPrompt,
        previousTrip: updated,
        catalogue,
        currentAircraftSlug,
      });
      const entry: ConciergeTurnEntry = {
        id: `${Date.now()}-edit`,
        userText: "Updated trip summary",
        response: { ...response, trip: updated },
      };
      const nextTurns = [...turns, entry];
      setTrip(updated);
      setTurns(nextTurns);
      persistSession(updated, nextTurns);
    },
    [catalogue, currentAircraftSlug, persistSession, trip, turns]
  );

  const clearSession = useCallback(() => {
    const empty = createEmptyTripState();
    setTrip(empty);
    setTurns([]);
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  const openConcierge = useCallback(
    (opts?: OpenConciergeOptions) => {
      setExplicitSlug(opts?.aircraftSlug ?? null);
      setOpen(true);
      if (opts?.initialPrompt) {
        submitPrompt(opts.initialPrompt, opts.aircraftSlug ?? null);
      }
    },
    [submitPrompt]
  );

  const closeConcierge = useCallback(() => setOpen(false), []);

  return (
    <ConciergeContext.Provider
      value={{
        open,
        openConcierge,
        closeConcierge,
        currentAircraftSlug,
        trip,
        turns,
        submitPrompt,
        updateTripDirectly,
        clearSession,
      }}
    >
      {children}
      <JayantConciergeDrawer catalogue={catalogue} />
    </ConciergeContext.Provider>
  );
}
