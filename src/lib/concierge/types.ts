import type { CharterAirport } from "@/lib/route-calculator";
import type { CutawayFocus, StudioSceneId } from "@/features/fleet/AircraftThreeStage";

export type ConciergePurpose =
  | "business"
  | "wedding"
  | "family-leisure"
  | "pilgrimage"
  | "medevac"
  | "group"
  | "transfer"
  | "vip-political"
  | null;

export interface ConciergeLeg {
  fromRaw: string;
  toRaw: string;
  fromAirport: CharterAirport | null;
  toAirport: CharterAirport | null;
  distanceKm: number | null;
  isUnknownOrigin: boolean;
  isUnknownDestination: boolean;
}

export interface ConciergePreferences {
  helicopterOnly: boolean;
  fixedWingOnly: boolean;
  twinEngine: boolean;
  standUpCabin: boolean;
  enclosedLavatory: boolean;
  nonstopPreferred: boolean;
  inFlightBaggage: boolean;
  budgetTier: "value" | "flagship" | null;
  budgetNote: string | null;
}

export interface ConciergeTripState {
  legs: ConciergeLeg[];
  tripType: "one-way" | "return" | "multi-stop";
  dateLabel: string | null;
  returnDateLabel: string | null;
  adults: number | null;
  children: number | null;
  totalPassengers: number | null;
  bags: number | null;
  purpose: ConciergePurpose;
  preferences: ConciergePreferences;
  unknownCities: string[];
  notes: string[];
}

export interface ConciergeSceneCommand {
  scene: StudioSceneId;
  focus?: CutawayFocus;
  label: string;
}

export interface ConciergeRecommendation {
  slug: string;
  id: string;
  displayTitle: string;
  classification: string;
  inquiryServiceKey: "private-jet" | "group-charter" | "helicopter";
  score: number;
  fitReasons: string[];
  unknownFlags: string[];
  tradeoffs: string[];
}

export type ConciergeOutcome =
  | "matches"
  | "group-charter"
  | "no-match"
  | "clarify"
  | "scene-command";

export interface ConciergeResponse {
  outcome: ConciergeOutcome;
  reply: string;
  trip: ConciergeTripState;
  recommendations: ConciergeRecommendation[];
  clarifyingQuestions: string[];
  unknownFlags: string[];
  rejectionSummary: string[];
  sceneCommand: ConciergeSceneCommand | null;
  disclaimer: string;
}

export interface ConciergeTurnEntry {
  id: string;
  userText: string;
  response: ConciergeResponse;
}
