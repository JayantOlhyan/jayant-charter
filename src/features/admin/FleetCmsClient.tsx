"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Box,
  Check,
  Download,
  ExternalLink,
  FileText,
  ImagePlus,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import type {
  FleetAircraftCmsOverride,
  FleetAircraftRecord,
  FleetGalleryItem,
  FleetTailRegistration,
  OperatorDisclosureMode,
} from "@/content/schemas";
import type { CmsStorageBackend, FleetCmsItemSummary } from "@/server/fleet-cms-store";
import type { AdminConfigStatus } from "@/server/admin-auth";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface FleetCmsClientProps {
  initialAuthenticated: boolean;
  initialActor?: string | null;
  initialConfig: AdminConfigStatus;
  initialBackend: CmsStorageBackend;
  initialItems: FleetCmsItemSummary[];
}

function toOverridePayload(ac: FleetAircraftRecord): FleetAircraftCmsOverride {
  return {
    operatorDisclosure: ac.operatorDisclosure,
    verificationStatus: ac.verificationStatus,
    statusBannerText: ac.statusBannerText ?? "",
    status: ac.status,
    gallery: ac.gallery,
    model3d: ac.model3d,
    bookingPdf: ac.bookingPdf ?? {
      url: "",
      title: `${ac.displayTitle} Charter Booking & Technical Dossier`,
      version: "2026 Edition",
      fileSizeLabel: "",
      highlights: [
        "Verified cabin dimensions, seating layout & baggage limits",
        "Route range, runway or helipad feasibility & cruise performance",
        "DGCA NSOP / AOC safety & operator verification checklist",
        "Charter booking workflow, GST billing & cancellation schedule",
      ],
    },
  };
}

export function FleetCmsClient({
  initialAuthenticated,
  initialActor,
  initialConfig,
  initialBackend,
  initialItems,
}: FleetCmsClientProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [actor, setActor] = useState<string>(initialActor ?? "admin");
  const [config, setConfig] = useState(initialConfig);
  const [backend, setBackend] = useState<CmsStorageBackend>(initialBackend);
  const [items, setItems] = useState<FleetCmsItemSummary[]>(initialItems);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialItems[0]?.aircraft.slug ?? "dassault-falcon-2000lx"
  );

  // Login state
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Editor state
  const currentSummary = useMemo(
    () => items.find((i) => i.aircraft.slug === selectedSlug) ?? items[0],
    [items, selectedSlug]
  );

  const [draft, setDraft] = useState<FleetAircraftCmsOverride | null>(() =>
    currentSummary ? toOverridePayload(currentSummary.aircraft) : null
  );
  const [confirmNotesText, setConfirmNotesText] = useState<string>(() =>
    currentSummary
      ? currentSummary.aircraft.operatorDisclosure.confirmBeforeQuoting.join("\n")
      : ""
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const applyDraftFromAircraft = (ac: FleetAircraftRecord) => {
    setDraft(toOverridePayload(ac));
    setConfirmNotesText(ac.operatorDisclosure.confirmBeforeQuoting.join("\n"));
  };

  const selectAircraft = (slug: string) => {
    setSelectedSlug(slug);
    setFeedback(null);
    const found = items.find((i) => i.aircraft.slug === slug);
    if (found) applyDraftFromAircraft(found.aircraft);
  };

  const loadFleet = async () => {
    setLoadError(null);
    try {
      const listRes = await fetch("/api/admin/fleet", { cache: "no-store" });
      if (!listRes.ok) {
        setLoadError("Unable to load fleet records from the CMS API.");
        return;
      }
      const listData = await listRes.json();
      setBackend(listData.backend);
      setItems(listData.items ?? []);
      if (listData.items?.[0]) {
        setSelectedSlug(listData.items[0].aircraft.slug);
        applyDraftFromAircraft(listData.items[0].aircraft);
      } else {
        setLoadError("No fleet records were returned.");
      }
    } catch {
      setLoadError("Network error while loading fleet records.");
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Sign-in failed.");
        return;
      }
      setConfig(data.config || config);
      if (data.actor) setActor(data.actor);
      setAuthenticated(true);
      setPassword("");

      await loadFleet();
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
    } catch {
      // Clear local CMS state even if sign-out request fails
    } finally {
      setAuthenticated(false);
      setItems([]);
      setDraft(null);
      setConfirmNotesText("");
      setLoadError(null);
    }
  };

  const handleSave = async () => {
    if (!currentSummary || !draft) return;
    setSaving(true);
    setFeedback(null);
    const parsedNotes = confirmNotesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const payload: FleetAircraftCmsOverride = {
      ...draft,
      operatorDisclosure: {
        ...draft.operatorDisclosure,
        confirmBeforeQuoting:
          parsedNotes.length > 0
            ? parsedNotes
            : ["Confirm exact configuration with operating carrier."],
      },
    };
    try {
      const res = await fetch(`/api/admin/fleet/${currentSummary.aircraft.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ kind: "error", text: data.error || "Save failed." });
        return;
      }
      setItems((prev) =>
        prev.map((item) =>
          item.aircraft.slug === currentSummary.aircraft.slug
            ? {
                aircraft: data.aircraft,
                hasOverride: true,
                updatedAt: data.savedAt,
                updatedBy: data.updatedBy ?? actor,
              }
            : item
        )
      );
      applyDraftFromAircraft(data.aircraft);
      setFeedback({
        kind: "success",
        text: `Saved and published ${currentSummary.aircraft.displayTitle}. Live page revalidated.`,
      });
    } catch {
      setFeedback({ kind: "error", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!currentSummary) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/fleet/${currentSummary.aircraft.slug}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ kind: "error", text: data.error || "Reset failed." });
        return;
      }
      setItems((prev) =>
        prev.map((item) =>
          item.aircraft.slug === currentSummary.aircraft.slug
            ? {
                aircraft: data.aircraft,
                hasOverride: false,
                updatedAt: null,
                updatedBy: null,
              }
            : item
        )
      );
      applyDraftFromAircraft(data.aircraft);
      setFeedback({
        kind: "success",
        text: `Restored ${currentSummary.aircraft.displayTitle} to baseline catalogue defaults.`,
      });
    } catch {
      setFeedback({ kind: "error", text: "Network error while resetting." });
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = async () => {
    try {
      const res = await fetch("/api/admin/fleet", { method: "POST" });
      if (!res.ok) {
        setFeedback({ kind: "error", text: "Export failed. Please retry." });
        return;
      }
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data.aircraft, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `fleet-aircraft-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setFeedback({ kind: "error", text: "Network error while exporting fleet JSON." });
    }
  };

  const handleFileUpload = async (
    file: File,
    target: "gallery" | "desktopGlb" | "mobileGlb" | "bookingPdf"
  ) => {
    if (!currentSummary || !draft) return;
    setUploading(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.set("slug", currentSummary.aircraft.slug);
      fd.set("file", file);
      const res = await fetch("/api/admin/fleet/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ kind: "error", text: data.error || "Upload failed." });
        return;
      }

      if (data.kind === "pdf") {
        setDraft({
          ...draft,
          bookingPdf: {
            url: data.url,
            title:
              draft.bookingPdf?.title ||
              `${currentSummary.aircraft.displayTitle} Charter Booking & Technical Dossier`,
            version: draft.bookingPdf?.version || "2026 Edition",
            fileSizeLabel:
              draft.bookingPdf?.fileSizeLabel ||
              `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
            highlights: draft.bookingPdf?.highlights ?? [
              "Verified cabin dimensions, seating layout & baggage limits",
              "Route range, runway or helipad feasibility & cruise performance",
              "DGCA NSOP / AOC safety & operator verification checklist",
              "Charter booking workflow, GST billing & cancellation schedule",
            ],
          },
        });
        setFeedback({
          kind: "success",
          text: `Uploaded Booking PDF to ${data.url}. Click Save & Publish.`,
        });
      } else if (data.kind === "glb") {
        setDraft({
          ...draft,
          model3d: {
            ...draft.model3d,
            ...(target === "mobileGlb"
              ? { mobileGlbUrl: data.url }
              : { desktopGlbUrl: data.url }),
          },
        });
        setFeedback({ kind: "success", text: `Uploaded 3D GLB model to ${data.url}. Click Save to publish.` });
      } else {
        const newPhoto: FleetGalleryItem = {
          url: data.url,
          alt: `${currentSummary.aircraft.displayTitle} photograph`,
          caption: `${currentSummary.aircraft.displayTitle} gallery photo`,
          role: "exterior",
          credit: "Uploaded via Fleet CMS",
          license: "Operator / Proprietary",
          width: data.width,
          height: data.height,
        };
        setDraft({
          ...draft,
          gallery: [...draft.gallery, newPhoto],
        });
        setFeedback({ kind: "success", text: "Photo uploaded and added to gallery. Click Save to publish." });
      }
    } catch {
      setFeedback({ kind: "error", text: "Upload failed due to network error." });
    } finally {
      setUploading(false);
    }
  };

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-6 sm:p-8">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--jc-teal)]">
          <Lock aria-hidden="true" className="size-4" />
          <span>Admin Fleet CMS</span>
        </div>
        <h2 className="jc-display-title mt-2 m-0 text-[var(--jc-ink)]">
          Sign in to manage fleet profiles
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-[var(--jc-muted)]">
          Edit operator disclosures, DGCA tail registrations, photo galleries, publication status, and future 3D models across all 17 aircraft landing pages.
        </p>

        {!config.configured && (
          <div className="mt-4 rounded-[4px] border border-[var(--jc-danger-border)] bg-[var(--jc-danger-bg)] p-3.5 text-[13px] text-[var(--jc-danger)]">
            <strong>Server setup required:</strong> Set <code>ADMIN_CMS_PASSWORD</code> in your environment variables before signing in on production.
          </div>
        )}

        {config.isDevFallback && (
          <div className="mt-4 rounded-[4px] border border-[var(--jc-line-strong)] bg-[var(--jc-stone)] p-3.5 text-[13px] text-[var(--jc-ink)]">
            Local development mode detected with no <code>ADMIN_CMS_PASSWORD</code> set. Default dev password: <code>jayant-dev-cms</code>
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-5 space-y-4">
          <div>
            <Label htmlFor="admin-password" className="text-[14px] font-medium text-[var(--jc-ink)]">
              CMS Password
            </Label>
            <Input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="jc-field mt-1.5 min-h-12"
            />
          </div>

          {authError && (
            <p role="alert" className="m-0 text-[13.5px] font-medium text-[var(--jc-danger)]">
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={authLoading || !config.configured}
            className="jc-btn-teal w-full"
          >
            {authLoading ? "Verifying..." : "Unlock Fleet CMS"}
          </button>
        </form>
      </div>
    );
  }

  if (!currentSummary || !draft) {
    return (
      <div className="mx-auto max-w-lg rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-6">
        <p role="alert" className="m-0 text-[14.5px] font-medium text-[var(--jc-danger)]">
          {loadError || "Unable to load fleet catalogue records."}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={loadFleet} className="jc-btn-teal min-h-11">
            Retry loading fleet
          </button>
          <button type="button" onClick={handleLogout} className="jc-btn-dark min-h-11">
            Sign out
          </button>
        </div>
      </div>
    );
  }

  const ac = currentSummary.aircraft;

  const updateTail = (idx: number, patch: Partial<FleetTailRegistration>) => {
    const next = [...draft.operatorDisclosure.tails];
    next[idx] = { ...next[idx], ...patch };
    setDraft({
      ...draft,
      operatorDisclosure: { ...draft.operatorDisclosure, tails: next },
    });
  };

  const movePhoto = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.gallery.length) return;
    const next = [...draft.gallery];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setDraft({ ...draft, gallery: next });
  };

  return (
    <div className="space-y-6">
      {/* Top Admin Status & Actions Bar */}
      <div className="flex flex-col gap-3 rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
          <Badge variant="outline" className="border-[var(--jc-line-strong)] bg-[var(--jc-stone)]">
            Storage: {backend === "netlify-blobs" ? "Netlify Blobs" : "Local SQLite"}
          </Badge>
          <span className="text-[var(--jc-muted)]">
            {items.filter((i) => i.hasOverride).length} of {items.length} profiles customized
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="jc-btn-outline-dark !min-h-10 !px-3.5 !text-[13px]"
          >
            <Download aria-hidden="true" className="size-4" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="jc-btn-outline-dark !min-h-10 !px-3.5 !text-[13px]"
          >
            <LogOut aria-hidden="true" className="size-4" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Main Responsive Split Editor */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
        {/* Mobile/Foldable Aircraft Picker */}
        <div className="lg:hidden">
          <Label htmlFor="mobile-aircraft-select" className="text-[13px] font-semibold text-[var(--jc-ink)]">
            Select aircraft to edit
          </Label>
          <select
            id="mobile-aircraft-select"
            value={selectedSlug}
            onChange={(e) => selectAircraft(e.target.value)}
            className="jc-field mt-1.5 min-h-12 w-full rounded-[3px] px-3 text-[14px]"
          >
            {items.map((item) => (
              <option key={item.aircraft.slug} value={item.aircraft.slug}>
                {item.aircraft.catalogNumber} - {item.aircraft.displayTitle}
                {item.hasOverride ? " (Edited)" : ""}
              </option>
            ))}
          </select>
        </div>

        {/* Desktop Sidebar List */}
        <aside className="hidden max-h-[78dvh] overflow-y-auto rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-2 lg:block">
          <ul className="m-0 list-none space-y-1 p-0">
            {items.map((item) => {
              const active = item.aircraft.slug === selectedSlug;
              return (
                <li key={item.aircraft.slug}>
                  <button
                    type="button"
                    onClick={() => selectAircraft(item.aircraft.slug)}
                    className={cn(
                      "flex w-full items-start justify-between gap-2 rounded-[4px] px-3 py-2.5 text-left text-[13.5px] transition-colors cursor-pointer",
                      active
                        ? "bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                        : "text-[var(--jc-ink)] hover:bg-[var(--jc-stone)]"
                    )}
                  >
                    <div className="min-w-0">
                      <span className="block truncate font-semibold">
                        {item.aircraft.catalogNumber}. {item.aircraft.displayTitle}
                      </span>
                      <span
                        className={cn(
                          "mt-0.5 block truncate text-[11.5px]",
                          active ? "text-[var(--jc-ivory-soft)]" : "text-[var(--jc-muted)]"
                        )}
                      >
                        {item.aircraft.operatorDisclosure.operatorName}, {item.aircraft.operatorDisclosure.tails.length} tails
                      </span>
                    </div>
                    {item.hasOverride && (
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold",
                          active
                            ? "bg-[var(--jc-gold)] text-[var(--jc-teal)]"
                            : "bg-[var(--jc-stone)] text-[var(--jc-teal)]"
                        )}
                      >
                        CMS
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Active Aircraft Editor Panel */}
        <div className="min-w-0 rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5 sm:p-7">
          <div className="flex flex-col gap-4 border-b border-[var(--jc-line-light)] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="m-0 text-[12.5px] font-medium text-[var(--jc-muted)]">
                #{ac.catalogNumber} - {ac.classification}
              </p>
              <h2 className="jc-display-title mt-1 m-0 text-[var(--jc-ink)]">
                {ac.displayTitle}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/fleet/${ac.slug}`}
                target="_blank"
                className="jc-btn-outline-dark !min-h-11 !px-3.5 !text-[13px]"
              >
                <span>Open live page</span>
                <ExternalLink aria-hidden="true" className="size-3.5" />
              </Link>
              {currentSummary.hasOverride && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={saving}
                  className="jc-btn-outline-dark !min-h-11 !px-3.5 !text-[13px]"
                >
                  <RotateCcw aria-hidden="true" className="size-3.5" />
                  <span>Reset</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="jc-btn-teal !min-h-11 !px-5 !text-[13.5px]"
              >
                <Save aria-hidden="true" className="size-4" />
                <span>{saving ? "Saving..." : "Save & Publish"}</span>
              </button>
            </div>
          </div>

          {feedback && (
            <div
              role="status"
              className={cn(
                "mt-4 flex items-center gap-2 rounded-[4px] border px-4 py-3 text-[13.5px] font-medium",
                feedback.kind === "success"
                  ? "border-[var(--jc-success-border)] bg-[var(--jc-success-bg)] text-[var(--jc-success)]"
                  : "border-[var(--jc-danger-border)] bg-[var(--jc-danger-bg)] text-[var(--jc-danger)]"
              )}
            >
              {feedback.kind === "success" && <Check aria-hidden="true" className="size-4 shrink-0" />}
              <span>{feedback.text}</span>
            </div>
          )}

          <Tabs defaultValue="operator" className="mt-6">
            <TabsList className="jc-tablist-scroll h-auto w-full justify-start gap-1 rounded-[4px] bg-[var(--jc-stone)] p-1">
              <TabsTrigger value="operator" className="min-h-10 px-3.5 text-[13px]">
                Operator &amp; Tails
              </TabsTrigger>
              <TabsTrigger value="status" className="min-h-10 px-3.5 text-[13px]">
                Publication &amp; Status
              </TabsTrigger>
              <TabsTrigger value="gallery" className="min-h-10 px-3.5 text-[13px]">
                Photo Gallery ({draft.gallery.length})
              </TabsTrigger>
              <TabsTrigger value="model3d" className="min-h-10 px-3.5 text-[13px]">
                3D Model Slot
              </TabsTrigger>
              <TabsTrigger value="bookingPdf" className="min-h-10 px-3.5 text-[13px]">
                Booking PDF
              </TabsTrigger>
            </TabsList>

            {/* Tab 1: Operator & Tails */}
            <TabsContent value="operator" className="mt-5 space-y-6">
              <div>
                <Label className="text-[14px] font-semibold text-[var(--jc-ink)]">
                  Public visibility of operator name &amp; tail registrations
                </Label>
                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {(
                    [
                      {
                        mode: "drawer",
                        title: "Verification Drawer",
                        desc: "Kept inside collapsible DGCA Verification accordion.",
                      },
                      {
                        mode: "open",
                        title: "Open on Page",
                        desc: "Operator & tail numbers shown openly on dossier.",
                      },
                      {
                        mode: "hidden",
                        title: "Hidden Publicly",
                        desc: "Only specs & generic DGCA NSOP notice shown.",
                      },
                    ] as Array<{ mode: OperatorDisclosureMode; title: string; desc: string }>
                  ).map((opt) => {
                    const selected = draft.operatorDisclosure.mode === opt.mode;
                    return (
                      <button
                        key={opt.mode}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setDraft({
                            ...draft,
                            operatorDisclosure: {
                              ...draft.operatorDisclosure,
                              mode: opt.mode,
                            },
                          })
                        }
                        className={cn(
                          "rounded-[4px] border p-3.5 text-left transition-colors cursor-pointer",
                          selected
                            ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                            : "border-[var(--jc-line-strong)] bg-[var(--jc-ivory)] text-[var(--jc-ink)]"
                        )}
                      >
                        <span className="block text-[13.5px] font-semibold">
                          {opt.title}
                        </span>
                        <span
                          className={cn(
                            "mt-1 block text-[12px]",
                            selected ? "text-[var(--jc-ivory-soft)]" : "text-[var(--jc-muted)]"
                          )}
                        >
                          {opt.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="op-name">Operating carrier name</Label>
                  <Input
                    id="op-name"
                    value={draft.operatorDisclosure.operatorName}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        operatorDisclosure: {
                          ...draft.operatorDisclosure,
                          operatorName: e.target.value,
                        },
                      })
                    }
                    className="jc-field mt-1.5 min-h-11"
                  />
                </div>
                <div>
                  <Label htmlFor="op-permit">DGCA permit number</Label>
                  <Input
                    id="op-permit"
                    value={draft.operatorDisclosure.permitNumber}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        operatorDisclosure: {
                          ...draft.operatorDisclosure,
                          permitNumber: e.target.value,
                        },
                      })
                    }
                    className="jc-field mt-1.5 min-h-11"
                  />
                </div>
                <div>
                  <Label htmlFor="op-date">Permit reference date</Label>
                  <Input
                    id="op-date"
                    value={draft.operatorDisclosure.permitReferenceDate}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        operatorDisclosure: {
                          ...draft.operatorDisclosure,
                          permitReferenceDate: e.target.value,
                        },
                      })
                    }
                    className="jc-field mt-1.5 min-h-11"
                  />
                </div>
              </div>

              {/* Tails Editor */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label className="text-[14px] font-semibold text-[var(--jc-ink)]">
                    Tail registrations ({draft.operatorDisclosure.tails.length})
                  </Label>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        operatorDisclosure: {
                          ...draft.operatorDisclosure,
                          totalListedTails: draft.operatorDisclosure.tails.length + 1,
                          tails: [
                            ...draft.operatorDisclosure.tails,
                            {
                              registration: "VT-NEW",
                              seatsListed: ac.seating.maxSeatsNumeric,
                              note: "",
                              activeForQuote: true,
                            },
                          ],
                        },
                      })
                    }
                    className="jc-btn-outline-dark !min-h-10 !px-3.5 !text-[12.5px]"
                  >
                    <Plus aria-hidden="true" className="size-3.5" />
                    <span>Add tail</span>
                  </button>
                </div>

                <div className="mt-3 space-y-2.5">
                  {draft.operatorDisclosure.tails.map((tail, idx) => (
                    <div
                      key={`tail-${idx}`}
                      className="grid grid-cols-1 gap-2.5 rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-ivory)] p-3 sm:grid-cols-[120px_90px_minmax(0,1fr)_auto_auto] sm:items-center"
                    >
                      <Input
                        aria-label="Registration"
                        value={tail.registration}
                        onChange={(e) =>
                          updateTail(idx, { registration: e.target.value })
                        }
                        className="jc-field min-h-10 font-mono text-[13px]"
                      />
                      <Input
                        aria-label="Seats"
                        type="number"
                        value={tail.seatsListed ?? ""}
                        onChange={(e) =>
                          updateTail(idx, {
                            seatsListed: e.target.value ? Number(e.target.value) : null,
                          })
                        }
                        placeholder="Seats"
                        className="jc-field min-h-10 tabular-nums"
                      />
                      <Input
                        aria-label="Tail note"
                        value={tail.note ?? ""}
                        onChange={(e) => updateTail(idx, { note: e.target.value })}
                        placeholder="Optional status/configuration note"
                        className="jc-field min-h-10"
                      />
                      <label className="inline-flex min-h-10 items-center gap-2 text-[12.5px] font-medium text-[var(--jc-ink)] cursor-pointer">
                        <Checkbox
                          checked={tail.activeForQuote ?? true}
                          onCheckedChange={(checked) =>
                            updateTail(idx, { activeForQuote: Boolean(checked) })
                          }
                        />
                        <span>Active</span>
                      </label>
                      <button
                        type="button"
                        aria-label={`Remove ${tail.registration}`}
                        onClick={() => {
                          const next = draft.operatorDisclosure.tails.filter(
                            (_, i) => i !== idx
                          );
                          setDraft({
                            ...draft,
                            operatorDisclosure: {
                              ...draft.operatorDisclosure,
                              totalListedTails: next.length,
                              tails: next,
                            },
                          });
                        }}
                        className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-[4px] border border-[var(--jc-line-light)] text-[var(--jc-danger)] hover:bg-[var(--jc-danger-bg)] cursor-pointer"
                      >
                        <Trash2 aria-hidden="true" className="size-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Confirm Before Quoting Checklist */}
              <div>
                <Label htmlFor="confirm-notes" className="text-[14px] font-semibold text-[var(--jc-ink)]">
                  Confirm before quoting notes (one per line)
                </Label>
                <Textarea
                  id="confirm-notes"
                  rows={4}
                  value={confirmNotesText}
                  onChange={(e) => setConfirmNotesText(e.target.value)}
                  className="jc-field mt-1.5"
                />
              </div>
            </TabsContent>

            {/* Tab 2: Publication & Verification Status */}
            <TabsContent value="status" className="mt-5 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="pub-status">Publication status</Label>
                  <select
                    id="pub-status"
                    value={draft.status}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        status: e.target.value as FleetAircraftCmsOverride["status"],
                      })
                    }
                    className="jc-field mt-1.5 min-h-11 w-full rounded-[3px] px-3 text-[14px]"
                  >
                    <option value="published">Published (live on /fleet &amp; /fleet/[slug])</option>
                    <option value="draft">Draft (hidden from public site)</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="ver-status">Fleet verification status</Label>
                  <select
                    id="ver-status"
                    value={draft.verificationStatus}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        verificationStatus: e.target
                          .value as FleetAircraftCmsOverride["verificationStatus"],
                      })
                    }
                    className="jc-field mt-1.5 min-h-11 w-full rounded-[3px] px-3 text-[14px]"
                  >
                    <option value="dgca-permit-listed">DGCA permit listed</option>
                    <option value="delivery-confirmed-pending">
                      Delivery confirmed (permit pending)
                    </option>
                    <option value="operator-mention-pending">
                      Operator mention (permit pending)
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <Label htmlFor="banner-text">Public verification banner note (optional)</Label>
                <Textarea
                  id="banner-text"
                  rows={3}
                  value={draft.statusBannerText ?? ""}
                  onChange={(e) =>
                    setDraft({ ...draft, statusBannerText: e.target.value })
                  }
                  placeholder="Displayed prominently on the landing page when pending verification or when special fleet notices apply."
                  className="jc-field mt-1.5"
                />
              </div>
            </TabsContent>

            {/* Tab 3: Photo Gallery Manager */}
            <TabsContent value="gallery" className="mt-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-4">
                <div>
                  <p className="m-0 text-[14px] font-semibold text-[var(--jc-ink)]">
                    Add photo to gallery
                  </p>
                  <p className="mt-0.5 mb-0 text-[12.5px] text-[var(--jc-muted)]">
                    Upload JPG, PNG, or WebP (optimized automatically) or remove unwanted frames below.
                  </p>
                </div>
                <label className="jc-btn-teal !min-h-11 !px-4 !text-[13px] cursor-pointer">
                  <ImagePlus aria-hidden="true" className="size-4" />
                  <span>{uploading ? "Uploading..." : "Upload photo"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="sr-only"
                    disabled={uploading}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileUpload(f, "gallery");
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>

              <div className="space-y-3">
                {draft.gallery.map((photo, idx) => (
                  <div
                    key={`${photo.url}-${idx}`}
                    className="grid grid-cols-1 gap-4 rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-ivory)] p-4 sm:grid-cols-[140px_minmax(0,1fr)]"
                  >
                    <div className="space-y-2">
                      <div className="aspect-[16/10] overflow-hidden rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)]">
                        <img
                          src={photo.url}
                          alt={photo.alt}
                          className="size-full object-cover"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => movePhoto(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move photo up"
                          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowUp aria-hidden="true" className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => movePhoto(idx, 1)}
                          disabled={idx === draft.gallery.length - 1}
                          aria-label="Move photo down"
                          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowDown aria-hidden="true" className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={draft.gallery.length <= 1}
                          onClick={() =>
                            setDraft({
                              ...draft,
                              gallery: draft.gallery.filter((_, i) => i !== idx),
                            })
                          }
                          aria-label="Remove photo"
                          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] text-[var(--jc-danger)] disabled:opacity-40 cursor-pointer"
                        >
                          <Trash2 aria-hidden="true" className="size-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div>
                        <Label className="text-[12px]">Role</Label>
                        <select
                          value={photo.role}
                          onChange={(e) => {
                            const next = [...draft.gallery];
                            next[idx] = {
                              ...photo,
                              role: e.target.value as FleetGalleryItem["role"],
                            };
                            setDraft({ ...draft, gallery: next });
                          }}
                          className="jc-field mt-1 min-h-10 w-full rounded-[3px] px-2.5 text-[13px]"
                        >
                          <option value="exterior">Exterior</option>
                          <option value="flight">In flight</option>
                          <option value="cabin">Cabin</option>
                          <option value="cockpit">Flight deck</option>
                          <option value="detail">Detail</option>
                        </select>
                      </div>
                      <div>
                        <Label className="text-[12px]">Credit / Attribution</Label>
                        <Input
                          value={photo.credit ?? ""}
                          onChange={(e) => {
                            const next = [...draft.gallery];
                            next[idx] = { ...photo, credit: e.target.value };
                            setDraft({ ...draft, gallery: next });
                          }}
                          className="jc-field mt-1 min-h-10 text-[13px]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <Label className="text-[12px]">Caption</Label>
                        <Input
                          value={photo.caption}
                          onChange={(e) => {
                            const next = [...draft.gallery];
                            next[idx] = { ...photo, caption: e.target.value };
                            setDraft({ ...draft, gallery: next });
                          }}
                          className="jc-field mt-1 min-h-10 text-[13px]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <Label className="text-[12px]">Alt text</Label>
                        <Input
                          value={photo.alt}
                          onChange={(e) => {
                            const next = [...draft.gallery];
                            next[idx] = { ...photo, alt: e.target.value };
                            setDraft({ ...draft, gallery: next });
                          }}
                          className="jc-field mt-1 min-h-10 text-[13px]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* Tab 4: Future 3D Model Pivot */}
            <TabsContent value="model3d" className="mt-5 space-y-5">
              <div className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-4">
                <div className="flex items-start gap-3">
                  <Box aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[var(--jc-teal)]" />
                  <div>
                    <p className="m-0 text-[14px] font-semibold text-[var(--jc-ink)]">
                      Future 3D GLB Showroom Pivot
                    </p>
                    <p className="mt-1 mb-0 text-[13px] leading-relaxed text-[var(--jc-muted)]">
                      Whenever you create a 3D model (.glb) for this aircraft, upload it below and enable the toggle. The public landing page hero will automatically upgrade into an interactive 3D viewer while keeping the photo gallery available as a tab.
                    </p>
                  </div>
                </div>
              </div>

              <label className="flex min-h-12 items-center gap-3 rounded-[4px] border border-[var(--jc-line-strong)] bg-[var(--jc-ivory)] px-4 py-3 text-[14px] font-semibold text-[var(--jc-ink)] cursor-pointer">
                <Checkbox
                  checked={draft.model3d.enabled}
                  onCheckedChange={(checked) =>
                    setDraft({
                      ...draft,
                      model3d: { ...draft.model3d, enabled: Boolean(checked) },
                    })
                  }
                />
                <span>Enable interactive 3D viewer on /fleet/{ac.slug}</span>
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="glb-desktop">Desktop GLB URL</Label>
                  <Input
                    id="glb-desktop"
                    value={draft.model3d.desktopGlbUrl}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        model3d: { ...draft.model3d, desktopGlbUrl: e.target.value },
                      })
                    }
                    placeholder="/models/v1/..."
                    className="jc-field mt-1.5 min-h-11 font-mono text-[13px]"
                  />
                  <label className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-[12.5px] font-semibold text-[var(--jc-teal)] underline underline-offset-4 cursor-pointer">
                    <span>Upload desktop .glb</span>
                    <input
                      type="file"
                      accept=".glb,model/gltf-binary"
                      className="sr-only"
                      disabled={uploading}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFileUpload(f, "desktopGlb");
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                <div>
                  <Label htmlFor="glb-mobile">Mobile GLB URL (optional)</Label>
                  <Input
                    id="glb-mobile"
                    value={draft.model3d.mobileGlbUrl}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        model3d: { ...draft.model3d, mobileGlbUrl: e.target.value },
                      })
                    }
                    placeholder="/models/v1/..."
                    className="jc-field mt-1.5 min-h-11 font-mono text-[13px]"
                  />
                  <label className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-[12.5px] font-semibold text-[var(--jc-teal)] underline underline-offset-4 cursor-pointer">
                    <span>Upload mobile .glb</span>
                    <input
                      type="file"
                      accept=".glb,model/gltf-binary"
                      className="sr-only"
                      disabled={uploading}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFileUpload(f, "mobileGlb");
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <Label htmlFor="glb-notes">3D model identity / configuration note</Label>
                <Input
                  id="glb-notes"
                  value={draft.model3d.notes}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      model3d: { ...draft.model3d, notes: e.target.value },
                    })
                  }
                  placeholder="Exterior study notes shown under the 3D viewer"
                  className="jc-field mt-1.5 min-h-11"
                />
              </div>
            </TabsContent>

            {/* Tab 5: Booking PDF Dossier */}
            <TabsContent value="bookingPdf" className="mt-5 space-y-5">
              <div className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-4">
                <div className="flex items-start gap-3">
                  <FileText aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[var(--jc-teal)]" />
                  <div>
                    <p className="m-0 text-[14px] font-semibold text-[var(--jc-ink)]">
                      Aircraft Booking PDF Dossier
                    </p>
                    <p className="mt-1 mb-0 text-[13px] leading-relaxed text-[var(--jc-muted)]">
                      Upload a custom .pdf dossier (&lt;= 5 MB) or set a repository path like{" "}
                      <code>/pdfs/fleet/{ac.slug}.pdf</code>. Visitors will see a direct download button on{" "}
                      <code>/fleet/{ac.slug}#booking-pdf</code>.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label htmlFor="pdf-url">PDF URL</Label>
                  <Input
                    id="pdf-url"
                    value={draft.bookingPdf?.url ?? ""}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        bookingPdf: {
                          url: e.target.value,
                          title:
                            draft.bookingPdf?.title ||
                            `${ac.displayTitle} Charter Booking & Technical Dossier`,
                          version: draft.bookingPdf?.version || "2026 Edition",
                          fileSizeLabel: draft.bookingPdf?.fileSizeLabel || "",
                          highlights: draft.bookingPdf?.highlights ?? [
                            "Verified cabin dimensions, seating layout & baggage limits",
                            "Route range, runway or helipad feasibility & cruise performance",
                            "DGCA NSOP / AOC safety & operator verification checklist",
                            "Charter booking workflow, GST billing & cancellation schedule",
                          ],
                        },
                      })
                    }
                    placeholder={`/pdfs/fleet/${ac.slug}.pdf`}
                    className="jc-field mt-1.5 min-h-11 font-mono text-[13px]"
                  />
                  <label className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-[12.5px] font-semibold text-[var(--jc-teal)] underline underline-offset-4 cursor-pointer">
                    <span>{uploading ? "Uploading..." : "Upload .pdf file"}</span>
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      className="sr-only"
                      disabled={uploading}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFileUpload(f, "bookingPdf");
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                <div>
                  <Label htmlFor="pdf-title">Dossier title</Label>
                  <Input
                    id="pdf-title"
                    value={draft.bookingPdf?.title ?? ""}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        bookingPdf: {
                          url: draft.bookingPdf?.url ?? "",
                          title: e.target.value,
                          version: draft.bookingPdf?.version || "2026 Edition",
                          fileSizeLabel: draft.bookingPdf?.fileSizeLabel || "",
                          highlights: draft.bookingPdf?.highlights ?? [
                            "Verified cabin dimensions, seating layout & baggage limits",
                            "Route range, runway or helipad feasibility & cruise performance",
                            "DGCA NSOP / AOC safety & operator verification checklist",
                            "Charter booking workflow, GST billing & cancellation schedule",
                          ],
                        },
                      })
                    }
                    className="jc-field mt-1.5 min-h-11"
                  />
                </div>

                <div>
                  <Label htmlFor="pdf-version">Version / File size label</Label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <Input
                      id="pdf-version"
                      aria-label="PDF version"
                      value={draft.bookingPdf?.version ?? ""}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          bookingPdf: {
                            url: draft.bookingPdf?.url ?? "",
                            title:
                              draft.bookingPdf?.title ||
                              `${ac.displayTitle} Charter Booking & Technical Dossier`,
                            version: e.target.value,
                            fileSizeLabel: draft.bookingPdf?.fileSizeLabel || "",
                            highlights: draft.bookingPdf?.highlights ?? [
                              "Verified cabin dimensions, seating layout & baggage limits",
                              "Route range, runway or helipad feasibility & cruise performance",
                              "DGCA NSOP / AOC safety & operator verification checklist",
                              "Charter booking workflow, GST billing & cancellation schedule",
                            ],
                          },
                        })
                      }
                      placeholder="2026 Edition"
                      className="jc-field min-h-11"
                    />
                    <Input
                      aria-label="PDF file size label"
                      value={draft.bookingPdf?.fileSizeLabel ?? ""}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          bookingPdf: {
                            url: draft.bookingPdf?.url ?? "",
                            title:
                              draft.bookingPdf?.title ||
                              `${ac.displayTitle} Charter Booking & Technical Dossier`,
                            version: draft.bookingPdf?.version || "2026 Edition",
                            fileSizeLabel: e.target.value,
                            highlights: draft.bookingPdf?.highlights ?? [
                              "Verified cabin dimensions, seating layout & baggage limits",
                              "Route range, runway or helipad feasibility & cruise performance",
                              "DGCA NSOP / AOC safety & operator verification checklist",
                              "Charter booking workflow, GST billing & cancellation schedule",
                            ],
                          },
                        })
                      }
                      placeholder="1.8 MB"
                      className="jc-field min-h-11"
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
