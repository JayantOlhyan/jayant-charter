"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  CreateInquiryPayloadSchema,
  type CreateInquiryFormValues,
  type CreateInquiryInput,
} from "@/server/inquiry-validation";
import { readAttributionContext } from "./attribution";
import { trackSafeEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import type { AircraftPreferenceOption, SiteSettings } from "@/content/schemas";

interface ProgressiveInquiryFormProps {
  settings: SiteSettings;
  aircraftOptions: AircraftPreferenceOption[];
  defaultService?: "private-jet" | "group-charter" | "helicopter" | "decide";
  defaultAircraftId?: string | null;
  defaultTopic?: string | null;
  defaultFrom?: string | null;
  defaultTo?: string | null;
  defaultVenue?: string | null;
  defaultPassengers?: number | null;
  defaultNotes?: string | null;
  defaultDepartureDate?: string | null;
  defaultReturnDate?: string | null;
  defaultTripType?: "one-way" | "return" | "multi-stop" | null;
  entryPage: string;
  embedded?: boolean;
}

type SubmissionState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; inquiryId: string }
  | { kind: "error"; message: string; retryAfterSeconds?: number; unavailable?: boolean };

function createSubmissionKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `jc-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

async function submitToNetlifyForms(
  payload: CreateInquiryInput,
  inquiryId: string
): Promise<boolean> {
  try {
    const routeSummary = payload.trip.legs
      .map((leg) =>
        [leg.from, leg.to, leg.localDate, leg.localTimeWindow]
          .filter(Boolean)
          .join(" -> ")
      )
      .filter(Boolean)
      .join(" | ");

    const body = new URLSearchParams();
    body.set("form-name", "charter-inquiry");
    body.set("bot-field", "");
    body.set(
      "subject",
      `New Jayant Charter inquiry ${inquiryId} (${payload.trip.service})`
    );
    body.set("inquiryId", inquiryId);
    body.set("name", payload.contact.name);
    body.set("phone", payload.contact.phone);
    body.set("email", payload.contact.email || "");
    body.set("service", payload.trip.service);
    body.set("tripType", payload.trip.type);
    body.set("routeSummary", routeSummary);
    body.set(
      "returnDate",
      payload.trip.type === "return" ? payload.trip.returnDate || "" : ""
    );
    body.set("flexibleDates", String(Boolean(payload.trip.flexibleDates)));
    body.set("timezone", payload.trip.timezone || "");
    body.set(
      "passengers",
      payload.trip.passengers != null ? String(payload.trip.passengers) : ""
    );
    body.set("venue", payload.trip.venue || "");
    body.set("enginePreference", payload.trip.enginePreference || "");
    body.set("aircraftPreference", payload.trip.aircraftPreferenceId || "");
    body.set("notes", payload.trip.notes || "");
    body.set("landingPath", payload.source.landingPath || "");
    body.set("referralToken", payload.source.referralToken || "");
    body.set("utmSource", payload.source.utmSource || "");
    body.set("utmMedium", payload.source.utmMedium || "");
    body.set("utmCampaign", payload.source.utmCampaign || "");
    body.set("consentNoticeVersion", payload.consents.noticeVersion);
    body.set("marketingConsent", String(Boolean(payload.consents.marketing)));

    const res = await fetch("/__forms.html", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      keepalive: true,
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

const SERVICE_CHOICES: Array<{
  value: "private-jet" | "group-charter" | "helicopter" | "decide";
  label: string;
}> = [
  { value: "private-jet", label: "Private jet" },
  { value: "group-charter", label: "Group charter" },
  { value: "helicopter", label: "Helicopter" },
  { value: "decide", label: "Help me decide" },
];

const TRIP_TYPE_CHOICES: Array<{
  value: "one-way" | "return" | "multi-stop";
  label: string;
}> = [
  { value: "one-way", label: "One-way" },
  { value: "return", label: "Return" },
  { value: "multi-stop", label: "Multi-stop" },
];

const ENGINE_CHOICES: Array<{
  value: "no-preference" | "single-engine" | "twin-engine";
  label: string;
}> = [
  { value: "no-preference", label: "No preference" },
  { value: "single-engine", label: "Single-engine" },
  { value: "twin-engine", label: "Twin-engine" },
];

const AIRCRAFT_CATEGORY_OPTIONS = [
  "Turboprop",
  "Light Jet",
  "Midsize Jet",
  "Super Midsize Jet",
  "Heavy / Large Jet",
  "Helicopter",
  "Chartered Airliner",
  "Other",
] as const;

const VALUE_ADDED_SERVICE_OPTIONS = [
  "Airport Pickup",
  "Hotel Drop-off",
  "Ground Transfers at Destination",
  "In-flight Catering / Custom Meals",
  "Wi-Fi & Entertainment",
  "Concierge Services",
  "Flower Showers / Special Requests",
] as const;

export function ProgressiveInquiryForm({
  settings,
  aircraftOptions,
  defaultService = "decide",
  defaultAircraftId = null,
  defaultTopic = null,
  defaultFrom = null,
  defaultTo = null,
  defaultVenue = null,
  defaultPassengers = null,
  defaultNotes = null,
  defaultDepartureDate = null,
  defaultReturnDate = null,
  defaultTripType = null,
  entryPage,
  embedded = false,
}: ProgressiveInquiryFormProps) {
  const formId = useId();
  const [missionTopic, setMissionTopic] = useState<string | null>(defaultTopic ?? null);
  const [selectedAircraftCategory, setSelectedAircraftCategory] = useState<string>("");
  const [selectedValueAdded, setSelectedValueAdded] = useState<string[]>([]);
  const [detailsOpen, setDetailsOpen] = useState<boolean>(
    Boolean(
      defaultAircraftId ||
        defaultService !== "decide" ||
        defaultFrom ||
        defaultTo ||
        defaultVenue ||
        defaultPassengers ||
        defaultNotes ||
        defaultDepartureDate
    )
  );
  const [submissionKey, setSubmissionKey] = useState<string>(() => createSubmissionKey());
  const [submitState, setSubmitState] = useState<SubmissionState>({ kind: "idle" });
  const hasStartedRef = useRef<boolean>(false);
  const statusHeadingRef = useRef<HTMLHeadingElement>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const focusErrorSummary = () => {
    window.requestAnimationFrame(() => {
      errorSummaryRef.current?.focus();
    });
  };

  const aircraftMap = useMemo(
    () => new Map(aircraftOptions.map((a) => [a.id, a])),
    [aircraftOptions]
  );

  const form = useForm<CreateInquiryFormValues, unknown, CreateInquiryInput>({
    resolver: zodResolver(CreateInquiryPayloadSchema),
    mode: "onBlur",
    defaultValues: {
      submissionKey,
      honeypot: "",
      contact: {
        name: "",
        phone: "",
        email: "",
      },
      trip: {
        service: defaultService,
        type: defaultTripType ?? "one-way",
        legs: [
          {
            from: defaultFrom ?? "",
            to: defaultTo ?? "",
            localDate: defaultDepartureDate ?? "",
            localTimeWindow: "",
          },
        ],
        returnDate: defaultReturnDate ?? "",
        flexibleDates: false,
        timezone: settings.timezone,
        passengers: defaultPassengers ?? null,
        venue: defaultVenue ?? "",
        enginePreference: "no-preference",
        aircraftPreferenceId: defaultAircraftId,
        notes: defaultNotes ?? "",
      },
      consents: {
        inquiryContact: false,
        noticeVersion: settings.contactNoticeVersion,
        marketing: false,
      },
      source: {
        landingPath: entryPage,
        referralToken: "",
        utmSource: "",
        utmMedium: "",
        utmCampaign: "",
      },
    },
  });

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    reset,
    formState: { errors },
  } = form;

  const { fields: legFields, append: appendLeg, remove: removeLeg } = useFieldArray({
    control,
    name: "trip.legs",
  });

  const watchedService = watch("trip.service");
  const watchedTripType = watch("trip.type");
  const watchedAircraftId = watch("trip.aircraftPreferenceId");
  const watchedConsent = watch("consents.inquiryContact");
  const watchedFlexible = watch("trip.flexibleDates");

  // Keep submissionKey synced into form state
  useEffect(() => {
    setValue("submissionKey", submissionKey);
  }, [setValue, submissionKey]);

  // Sync external service/aircraft preference changes cleanly without losing user input
  useEffect(() => {
    if (defaultService) {
      setValue("trip.service", defaultService);
    }
  }, [defaultService, setValue]);

  useEffect(() => {
    if (defaultAircraftId !== undefined) {
      setValue("trip.aircraftPreferenceId", defaultAircraftId);
      if (defaultAircraftId) setDetailsOpen(true);
    }
  }, [defaultAircraftId, setValue]);

  useEffect(() => {
    setMissionTopic(defaultTopic ?? null);
  }, [defaultTopic]);

  useEffect(() => {
    if (defaultFrom) {
      setValue("trip.legs.0.from", defaultFrom);
      setDetailsOpen(true);
    }
    if (defaultTo) {
      setValue("trip.legs.0.to", defaultTo);
      setDetailsOpen(true);
    }
    if (defaultVenue) {
      setValue("trip.venue", defaultVenue);
      setDetailsOpen(true);
    }
    if (typeof defaultPassengers === "number") {
      setValue("trip.passengers", defaultPassengers);
      setDetailsOpen(true);
    }
  }, [defaultFrom, defaultTo, defaultVenue, defaultPassengers, setValue]);

  // Populate client timezone & session attribution once mounted
  useEffect(() => {
    try {
      const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detectedTz) setValue("trip.timezone", detectedTz);
    } catch {
      // Keep default timezone
    }
    const attr = readAttributionContext();
    setValue("source.landingPath", attr.landingPath || entryPage);
    setValue("source.referralToken", attr.referralToken);
    setValue("source.utmSource", attr.utmSource);
    setValue("source.utmMedium", attr.utmMedium);
    setValue("source.utmCampaign", attr.utmCampaign);
  }, [entryPage, setValue]);

  // Ensure multi-stop always has at least 2 legs when selected
  useEffect(() => {
    if (watchedTripType === "multi-stop" && legFields.length < 2) {
      appendLeg({ from: "", to: "", localDate: "", localTimeWindow: "" });
    }
  }, [watchedTripType, legFields.length, appendLeg]);

  const markStarted = () => {
    if (!hasStartedRef.current) {
      hasStartedRef.current = true;
      trackSafeEvent({
        name: "inquiry_started",
        entryPage,
        service: watchedService || "decide",
      });
    }
  };

  const onSubmit = async (values: CreateInquiryInput) => {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setSubmitState({
        kind: "error",
        message:
          "You appear to be offline. Your trip details remain on screen; reconnect and press Request a callback to submit safely.",
      });
      focusErrorSummary();
      return;
    }

    setSubmitState({ kind: "submitting" });

    // Strip orphaned fields when user switches trip type or service
    const normalizedLegs =
      values.trip.type === "multi-stop"
        ? values.trip.legs
        : values.trip.legs.slice(0, 1);
    const normalizedReturnDate =
      values.trip.type === "return" ? (values.trip.returnDate ?? "") : "";
    const normalizedVenue =
      values.trip.service === "helicopter" || values.trip.service === "group-charter"
        ? (values.trip.venue ?? "")
        : "";

    // Attach mission focus, aircraft category, and value-added preferences without clipping user notes
    const prefixParts: string[] = [];
    if (missionTopic) prefixParts.push(`[Service focus: ${missionTopic}]`);
    if (selectedAircraftCategory) prefixParts.push(`[Aircraft type: ${selectedAircraftCategory}]`);
    if (selectedValueAdded.length > 0) {
      prefixParts.push(`[Add-ons: ${selectedValueAdded.join(", ")}]`);
    }
    const topicPrefix = prefixParts.join(" ");
    const trimmedNotes = values.trip.notes?.trim() ?? "";
    let combinedNotes = trimmedNotes;
    if (topicPrefix && !trimmedNotes.includes(topicPrefix)) {
      if (!trimmedNotes) {
        combinedNotes = topicPrefix.slice(0, 1200);
      } else if (topicPrefix.length + 1 + trimmedNotes.length <= 1200) {
        combinedNotes = `${topicPrefix} ${trimmedNotes}`;
      } else {
        const prefixBudget = Math.max(0, 1200 - trimmedNotes.length - 1);
        combinedNotes =
          prefixBudget >= 12
            ? `${topicPrefix.slice(0, prefixBudget)} ${trimmedNotes}`
            : trimmedNotes.slice(0, 1200);
      }
    }

    const payload: CreateInquiryInput = {
      ...values,
      submissionKey,
      consents: {
        ...values.consents,
        inquiryContact: true,
      },
      trip: {
        ...values.trip,
        legs: normalizedLegs,
        returnDate: normalizedReturnDate,
        venue: normalizedVenue,
        notes: combinedNotes,
      },
    };

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
      });

      const data = (await response.json().catch(() => ({}))) as {
        inquiryId?: string;
        status?: string;
        error?: string;
        message?: string;
        fieldErrors?: Record<string, string>;
        retryAfterSeconds?: number;
      };

      if (response.status === 201 || response.status === 200) {
        const inquiryId = data.inquiryId || "RECORDED";
        await submitToNetlifyForms(payload, inquiryId).catch(() => false);
        setSubmitState({ kind: "success", inquiryId });
        trackSafeEvent({
          name: "inquiry_submitted",
          service: values.trip.service,
          hasReferral: Boolean(values.source.referralToken),
        });
        requestAnimationFrame(() => statusHeadingRef.current?.focus());
        return;
      }

      if (response.status === 422 && data.fieldErrors) {
        for (const [fieldPath, msg] of Object.entries(data.fieldErrors)) {
          setError(fieldPath as keyof CreateInquiryInput, { message: msg });
          trackSafeEvent({
            name: "inquiry_validation_error",
            fieldKey: fieldPath,
            errorCode: "server_validation",
          });
        }
        setSubmitState({
          kind: "error",
          message: data.message || "Please review the highlighted fields.",
        });
        focusErrorSummary();
        return;
      }

      if (response.status === 409) {
        // Payload changed under old key: issue fresh key and let user resubmit safely
        setSubmissionKey(createSubmissionKey());
        setSubmitState({
          kind: "error",
          message:
            "Your trip details were updated after a prior attempt. Please press Request a callback once more to record this new request.",
        });
        focusErrorSummary();
        return;
      }

      if (response.status === 429) {
        setSubmitState({
          kind: "error",
          message:
            data.message ||
            "Too many requests were sent in a short window. Your details remain on screen so you can retry shortly.",
          retryAfterSeconds: data.retryAfterSeconds,
        });
        focusErrorSummary();
        return;
      }

      if (response.status === 503 && data.error !== "intake_unavailable") {
        const fallbackId = `JC-NF-${Date.now().toString(36).toUpperCase()}`;
        const capturedByNetlify = await submitToNetlifyForms(payload, fallbackId);
        if (capturedByNetlify) {
          setSubmitState({ kind: "success", inquiryId: fallbackId });
          trackSafeEvent({
            name: "inquiry_submitted",
            service: values.trip.service,
            hasReferral: Boolean(values.source.referralToken),
          });
          requestAnimationFrame(() => statusHeadingRef.current?.focus());
          return;
        }
      }

      setSubmitState({
        kind: "error",
        message:
          data.message ||
          "We could not record your inquiry right now. Your entered details have been kept so you can retry.",
        unavailable: response.status === 503,
      });
      focusErrorSummary();
    } catch (err) {
      const timedOut =
        err instanceof Error &&
        (err.name === "TimeoutError" || err.name === "AbortError");
      // Network interruption or timeout: keep identical submissionKey so retry is safely idempotent (AC12)
      setSubmitState({
        kind: "error",
        message: timedOut
          ? "The inquiry request timed out before confirmation arrived. Your trip details remain on screen; press Request a callback to retry safely without creating a duplicate."
          : "Connection interrupted before confirmation arrived. Press Request a callback again to safely retry without creating a duplicate inquiry.",
      });
      focusErrorSummary();
    }
  };

  const handleStartAnother = () => {
    const nextKey = createSubmissionKey();
    setSubmissionKey(nextKey);
    let detectedTz = settings.timezone;
    try {
      detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone || settings.timezone;
    } catch {
      detectedTz = settings.timezone;
    }
    setMissionTopic(defaultTopic ?? null);
    setSelectedAircraftCategory("");
    setSelectedValueAdded([]);
    reset({
      submissionKey: nextKey,
      honeypot: "",
      contact: { name: "", phone: "", email: "" },
      trip: {
        service: defaultService,
        type: "one-way",
        legs: [
          {
            from: defaultFrom ?? "",
            to: defaultTo ?? "",
            localDate: "",
            localTimeWindow: "",
          },
        ],
        returnDate: "",
        flexibleDates: false,
        timezone: detectedTz,
        passengers: defaultPassengers ?? null,
        venue: defaultVenue ?? "",
        enginePreference: "no-preference",
        aircraftPreferenceId: defaultAircraftId ?? null,
        notes: "",
      },
      consents: {
        inquiryContact: false,
        noticeVersion: settings.contactNoticeVersion,
        marketing: false,
      },
      source: readAttributionContext(),
    });
    setSubmitState({ kind: "idle" });
  };

  const selectedAircraft = watchedAircraftId ? aircraftMap.get(watchedAircraftId) : null;

  if (!settings.featureFlags.enableIntake) {
    return (
      <div
        role="status"
        className={cn(embedded ? "py-4" : "jc-editorial-card p-8")}
      >
        <h3 className="font-serif text-[28px] text-[var(--jc-ink)]">
          Online inquiries are temporarily paused
        </h3>
        <p className="mt-3 text-[15px] text-[var(--jc-muted)]">
          Please check back shortly while maintenance is completed.
        </p>
      </div>
    );
  }

  if (submitState.kind === "success") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-[16px] border border-[var(--jc-success-border)] bg-[var(--jc-success-bg)] p-7 sm:p-10"
      >
        <div className="flex items-start gap-3.5">
          <CheckCircle2
            aria-hidden="true"
            className="mt-1 size-6 shrink-0 text-[var(--jc-success)]"
          />
          <div>
            <h3
              ref={statusHeadingRef}
              tabIndex={-1}
              className="font-serif text-[30px] leading-tight text-[var(--jc-ink)] outline-none"
            >
              Your inquiry has been received.
            </h3>
            <p className="mt-3 max-w-[54ch] text-[16px] leading-relaxed text-[var(--jc-ink)]">
              Jayant will contact you to discuss the trip. Submitting this request records your inquiry so feasibility can be checked; availability, aircraft selection, and pricing are confirmed separately in your quote.
            </p>

            <dl className="mt-6 grid grid-cols-1 gap-3 border-t border-[var(--jc-success-border)] pt-5 text-[14px] sm:grid-cols-2">
              <div>
                <dt className="text-[var(--jc-muted)]">Reference ID</dt>
                <dd className="mt-0.5 font-semibold text-[var(--jc-ink)] tabular-nums">
                  {submitState.inquiryId}
                </dd>
              </div>
              {settings.responseHoursConfigured && settings.responseHoursLabel && (
                <div>
                  <dt className="text-[var(--jc-muted)]">Staffed response window</dt>
                  <dd className="mt-0.5 font-medium text-[var(--jc-ink)]">
                    {settings.responseHoursLabel}
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleStartAnother}
                className="jc-btn-outline-dark !min-h-[44px] !text-[14px]"
              >
                Submit another trip
              </button>
              <Link
                href="/aircraft"
                className="jc-btn-teal !min-h-[44px] !text-[14px]"
              >
                Explore aircraft examples
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const legErrorEntries: Array<{ id: string; text: string; inDetails: boolean }> = [];
  if (Array.isArray(errors.trip?.legs)) {
    errors.trip.legs.forEach((legErr, index) => {
      if (legErr?.from?.message) {
        legErrorEntries.push({
          id: `${formId}-from-${index}`,
          text: legErr.from.message,
          inDetails: true,
        });
      }
      if (legErr?.to?.message) {
        legErrorEntries.push({
          id: `${formId}-to-${index}`,
          text: legErr.to.message,
          inDetails: true,
        });
      }
      if (legErr?.localDate?.message) {
        legErrorEntries.push({
          id: `${formId}-date-${index}`,
          text: legErr.localDate.message,
          inDetails: true,
        });
      }
    });
  }

  const errorEntries = [
    errors.contact?.name?.message && { id: `${formId}-name`, text: errors.contact.name.message, inDetails: false },
    errors.contact?.phone?.message && { id: `${formId}-phone`, text: errors.contact.phone.message, inDetails: false },
    errors.contact?.email?.message && { id: `${formId}-email`, text: errors.contact.email.message, inDetails: true },
    ...legErrorEntries,
    errors.trip?.returnDate?.message && {
      id: `${formId}-return-date`,
      text: errors.trip.returnDate.message,
      inDetails: true,
    },
    errors.trip?.passengers?.message && {
      id: `${formId}-passengers`,
      text: errors.trip.passengers.message,
      inDetails: true,
    },
    errors.trip?.venue?.message && {
      id: `${formId}-venue`,
      text: errors.trip.venue.message,
      inDetails: true,
    },
    errors.trip?.notes?.message && {
      id: `${formId}-notes`,
      text: errors.trip.notes.message,
      inDetails: false,
    },
    errors.consents?.inquiryContact?.message && {
      id: `${formId}-consent`,
      text: errors.consents.inquiryContact.message,
      inDetails: false,
    },
  ].filter((item): item is { id: string; text: string; inDetails: boolean } => Boolean(item));

  return (
    <form
      onSubmit={handleSubmit(onSubmit, () => focusErrorSummary())}
      onFocusCapture={markStarted}
      noValidate
      className={cn(embedded ? "" : "jc-editorial-card p-5 sm:p-10")}
    >
      {/* Hidden honeypot against automated spam */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={`${formId}-company`}>Leave this field blank</label>
        <input
          id={`${formId}-company`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("honeypot")}
        />
      </div>

      {/* Accessible error summary when validation or submission fails */}
      {(errorEntries.length > 0 || submitState.kind === "error") && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          className="mb-7 rounded-[12px] border border-[var(--jc-danger-border)] bg-[var(--jc-danger-bg)] p-4 text-[14px] text-[var(--jc-danger)] outline-none"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="m-0 font-semibold">
                {submitState.kind === "error"
                  ? submitState.message
                  : "Please check the required details below."}
              </p>
              {submitState.kind === "error" && submitState.retryAfterSeconds && (
                <p className="mt-1 m-0 text-[13px] tabular-nums">
                  Suggested retry wait: {submitState.retryAfterSeconds} seconds.
                </p>
              )}
              {errorEntries.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {errorEntries.map((err) => (
                    <li key={err.id}>
                      <a
                        href={`#${err.id}`}
                        onClick={(e) => {
                          if (err.inDetails && !detailsOpen) {
                            e.preventDefault();
                            setDetailsOpen(true);
                            requestAnimationFrame(() => {
                              const el = document.getElementById(err.id);
                              el?.scrollIntoView({ block: "center" });
                              el?.focus();
                            });
                          }
                        }}
                        className="underline underline-offset-2"
                      >
                        {err.text}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Essential Minimum Intake (PRD Section 10.1: Name, Phone, Permission) */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <Label
            htmlFor={`${formId}-name`}
            className="text-[13px] font-semibold text-[var(--jc-ink)]"
          >
            Full name <span className="text-[var(--jc-danger)]">*</span>
          </Label>
          <Input
            id={`${formId}-name`}
            type="text"
            autoComplete="name"
            placeholder="Your name or executive office"
            maxLength={100}
            aria-invalid={Boolean(errors.contact?.name)}
            aria-describedby={errors.contact?.name ? `${formId}-name-err` : undefined}
            className="jc-field mt-2"
            {...register("contact.name")}
          />
          <p
            id={`${formId}-name-err`}
            className="mt-1.5 min-h-[1.15rem] text-[12.5px] text-[var(--jc-danger)]"
          >
            {errors.contact?.name?.message || ""}
          </p>
        </div>

        <div>
          <Label
            htmlFor={`${formId}-phone`}
            className="text-[13px] font-semibold text-[var(--jc-ink)]"
          >
            Phone with country code <span className="text-[var(--jc-danger)]">*</span>
          </Label>
          <Input
            id={`${formId}-phone`}
            type="tel"
            autoComplete="tel"
            placeholder="+91 98765 43210 or +44 7700 900123"
            aria-invalid={Boolean(errors.contact?.phone)}
            aria-describedby={errors.contact?.phone ? `${formId}-phone-err` : `${formId}-phone-hint`}
            className="jc-field mt-2 tabular-nums"
            {...register("contact.phone")}
          />
          {errors.contact?.phone?.message ? (
            <p
              id={`${formId}-phone-err`}
              className="mt-1.5 min-h-[1.15rem] text-[12.5px] text-[var(--jc-danger)]"
            >
              {errors.contact.phone.message}
            </p>
          ) : (
            <p
              id={`${formId}-phone-hint`}
              className="mt-1.5 min-h-[1.15rem] text-[12.5px] text-[var(--jc-muted)]"
            >
              Include international prefix so Jayant can reach you directly.
            </p>
          )}
        </div>
      </div>

      {/* Service Selection — Sculpted tactile pill chips matching modal geometry */}
      <fieldset className="mt-3 border-0 p-0">
        <legend className="text-[13px] font-semibold text-[var(--jc-ink)]">
          Service <span className="font-normal text-[var(--jc-muted)]">(optional)</span>
        </legend>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {SERVICE_CHOICES.map((option) => {
            const active = watchedService === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setValue("trip.service", option.value)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[13.5px] font-medium whitespace-nowrap transition-[background-color,border-color,color] duration-150 cursor-pointer sm:px-5 sm:text-[14px]",
                  active
                    ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                    : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
                )}
              >
                {active && (
                  <Check aria-hidden="true" className="size-3.5 text-[var(--jc-gold)]" />
                )}
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Removable Mission / Route Focus Badge */}
      {missionTopic && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] px-5 py-3 text-[14px]">
          <div>
            <span className="text-[var(--jc-muted)]">Mission focus: </span>
            <strong className="font-semibold text-[var(--jc-ink)]">{missionTopic}</strong>
          </div>
          <button
            type="button"
            onClick={() => setMissionTopic(null)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-3.5 text-[13px] font-medium text-[var(--jc-ink)] transition-colors hover:border-[var(--jc-teal)] cursor-pointer"
          >
            <X aria-hidden="true" className="size-3.5" />
            <span>Remove</span>
          </button>
        </div>
      )}

      {/* Removable Aircraft Preference Badge (AC04) */}
      {selectedAircraft && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] px-5 py-3.5 text-[14px]">
          <div>
            <span className="text-[var(--jc-muted)]">Aircraft preference attached: </span>
            <strong className="font-semibold text-[var(--jc-ink)]">
              {selectedAircraft.displayTitle}
            </strong>
            <span className="block text-[12px] text-[var(--jc-muted)]">
              Saved as a preference only; availability is confirmed in your quote.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setValue("trip.aircraftPreferenceId", null)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-3.5 text-[13px] font-medium text-[var(--jc-ink)] transition-colors hover:border-[var(--jc-teal)] cursor-pointer"
          >
            <X aria-hidden="true" className="size-3.5" />
            <span>Remove</span>
          </button>
        </div>
      )}

      {/* Flush Jesko-style Hairline Disclosure Row for Optional Trip Details */}
      <div className="mt-7 border-y border-[var(--jc-line-light)] py-2">
        <button
          type="button"
          aria-expanded={detailsOpen}
          aria-controls={`${formId}-trip-details`}
          onClick={() => setDetailsOpen((prev) => !prev)}
          className="group flex min-h-12 w-full items-center justify-between gap-4 py-2 text-left cursor-pointer"
        >
          <span className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <span className="text-[15px] font-semibold text-[var(--jc-ink)] whitespace-nowrap">
              Add trip details
            </span>
            <span className="text-[13px] font-normal text-[var(--jc-muted)]">
              Route, dates, passengers, or venue
            </span>
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] transition-transform duration-300 group-hover:border-[var(--jc-teal)]",
              detailsOpen && "rotate-45"
            )}
          >
            <Plus className="size-3.5" />
          </span>
        </button>

        {detailsOpen && (
          <div id={`${formId}-trip-details`} className="space-y-6 pb-5 pt-4">
            {/* Trip Type */}
            <fieldset className="border-0 p-0">
              <legend className="text-[13px] font-semibold text-[var(--jc-ink)]">
                Trip type
              </legend>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {TRIP_TYPE_CHOICES.map((choice) => {
                  const selected = watchedTripType === choice.value;
                  return (
                    <button
                      key={choice.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setValue("trip.type", choice.value)}
                      className={cn(
                        "min-h-10 rounded-full border px-4 text-[13.5px] font-medium whitespace-nowrap transition-colors cursor-pointer",
                        selected
                          ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                          : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
                      )}
                    >
                      {choice.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Dynamic Route Legs */}
            <div className="space-y-4">
              {(watchedTripType === "multi-stop" ? legFields : legFields.slice(0, 1)).map((field, index) => (
                <div
                  key={field.id}
                  className="rounded-[14px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)]/60 p-4 sm:p-5"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-[13px] font-semibold text-[var(--jc-ink)]">
                      {watchedTripType === "multi-stop" ? `Leg ${index + 1}` : "Route and travel date"}
                    </span>
                    {watchedTripType === "multi-stop" && legFields.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeLeg(index)}
                        className="inline-flex min-h-11 items-center gap-1 text-[13px] text-[var(--jc-danger)] hover:underline cursor-pointer"
                      >
                        <Trash2 aria-hidden="true" className="size-3.5" />
                        <span>Remove leg</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <Label
                        htmlFor={`${formId}-from-${index}`}
                        className="text-[13px] font-medium text-[var(--jc-ink)]"
                      >
                        Departure city or airport
                      </Label>
                      <Input
                        id={`${formId}-from-${index}`}
                        placeholder="e.g. New Delhi (VIDP) or Mumbai (VABB)"
                        className="jc-field mt-1.5"
                        {...register(`trip.legs.${index}.from`)}
                      />
                    </div>

                    <div>
                      <Label
                        htmlFor={`${formId}-to-${index}`}
                        className="text-[13px] font-medium text-[var(--jc-ink)]"
                      >
                        Destination city, airport, or venue
                      </Label>
                      <Input
                        id={`${formId}-to-${index}`}
                        placeholder="e.g. New Delhi, Mumbai, or Udaipur"
                        className="jc-field mt-1.5"
                        {...register(`trip.legs.${index}.to`)}
                      />
                    </div>

                    <div>
                      <Label
                        htmlFor={`${formId}-date-${index}`}
                        className="text-[13px] font-medium text-[var(--jc-ink)]"
                      >
                        Local departure date
                      </Label>
                      <Input
                        id={`${formId}-date-${index}`}
                        type="date"
                        className="jc-field mt-1.5 tabular-nums"
                        {...register(`trip.legs.${index}.localDate`)}
                      />
                    </div>

                    <div>
                      <Label
                        htmlFor={`${formId}-window-${index}`}
                        className="text-[13px] font-medium text-[var(--jc-ink)]"
                      >
                        Preferred local time window
                      </Label>
                      <Input
                        id={`${formId}-window-${index}`}
                        placeholder="e.g. Morning departure, flexible"
                        className="jc-field mt-1.5"
                        {...register(`trip.legs.${index}.localTimeWindow`)}
                      />
                    </div>
                  </div>
                </div>
              ))}

              {watchedTripType === "multi-stop" && legFields.length < 6 && (
                <button
                  type="button"
                  onClick={() =>
                    appendLeg({ from: "", to: "", localDate: "", localTimeWindow: "" })
                  }
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-4 text-[13.5px] font-medium text-[var(--jc-ink)] transition-colors hover:border-[var(--jc-teal)] cursor-pointer"
                >
                  <Plus aria-hidden="true" className="size-4" />
                  <span>Add another leg</span>
                </button>
              )}
            </div>

            {/* Conditional Return Date + Passengers + Email */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {watchedTripType === "return" && (
                <div>
                  <Label
                    htmlFor={`${formId}-return-date`}
                    className="text-[13px] font-semibold text-[var(--jc-ink)]"
                  >
                    Return date
                  </Label>
                  <Input
                    id={`${formId}-return-date`}
                    type="date"
                    aria-invalid={Boolean(errors.trip?.returnDate)}
                    aria-describedby={
                      errors.trip?.returnDate ? `${formId}-return-date-err` : undefined
                    }
                    className="jc-field mt-1.5 tabular-nums"
                    {...register("trip.returnDate")}
                  />
                  {errors.trip?.returnDate?.message && (
                    <p
                      id={`${formId}-return-date-err`}
                      className="mt-1.5 text-[12.5px] text-[var(--jc-danger)]"
                    >
                      {errors.trip.returnDate.message}
                    </p>
                  )}
                </div>
              )}

              <div>
                <Label
                  htmlFor={`${formId}-passengers`}
                  className="text-[13px] font-semibold text-[var(--jc-ink)]"
                >
                  Passengers
                </Label>
                <Input
                  id={`${formId}-passengers`}
                  type="number"
                  min={1}
                  inputMode="numeric"
                  placeholder="e.g. 4, 22, or larger group"
                  aria-invalid={Boolean(errors.trip?.passengers)}
                  aria-describedby={
                    errors.trip?.passengers ? `${formId}-passengers-err` : undefined
                  }
                  className="jc-field mt-1.5 tabular-nums"
                  {...register("trip.passengers", {
                    setValueAs: (v: string) => {
                      if (v === "" || v === null || v === undefined) return null;
                      const n = Number(v);
                      return Number.isNaN(n) ? null : n;
                    },
                  })}
                />
                {errors.trip?.passengers?.message && (
                  <p
                    id={`${formId}-passengers-err`}
                    className="mt-1.5 text-[12.5px] text-[var(--jc-danger)]"
                  >
                    {errors.trip.passengers.message}
                  </p>
                )}
              </div>

              <div>
                <Label
                  htmlFor={`${formId}-email`}
                  className="text-[13px] font-semibold text-[var(--jc-ink)]"
                >
                  Email <span className="font-normal text-[var(--jc-muted)]">(optional)</span>
                </Label>
                <Input
                  id={`${formId}-email`}
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  aria-invalid={Boolean(errors.contact?.email)}
                  aria-describedby={
                    errors.contact?.email ? `${formId}-email-err` : undefined
                  }
                  className="jc-field mt-1.5"
                  {...register("contact.email")}
                />
                {errors.contact?.email?.message && (
                  <p
                    id={`${formId}-email-err`}
                    className="mt-1.5 text-[12.5px] text-[var(--jc-danger)]"
                  >
                    {errors.contact.email.message}
                  </p>
                )}
              </div>
            </div>

            {/* Flexible dates toggle */}
            <div className="flex items-center gap-3">
              <Checkbox
                id={`${formId}-flexible`}
                checked={Boolean(watchedFlexible)}
                onCheckedChange={(checked) => setValue("trip.flexibleDates", Boolean(checked))}
              />
              <Label
                htmlFor={`${formId}-flexible`}
                className="text-[14px] font-normal text-[var(--jc-ink)] cursor-pointer"
              >
                My travel dates are flexible
              </Label>
            </div>

            {/* Helicopter & Event Venue Fields */}
            {(watchedService === "helicopter" || watchedService === "group-charter") && (
              <div className="grid grid-cols-1 gap-4 rounded-[14px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)]/60 p-5 sm:grid-cols-2">
                <div>
                  <Label
                    htmlFor={`${formId}-venue`}
                    className="text-[13px] font-semibold text-[var(--jc-ink)]"
                  >
                    City and venue or property name
                  </Label>
                  <Input
                    id={`${formId}-venue`}
                    placeholder="e.g. Udaipur resort or hotel name"
                    className="jc-field mt-1.5"
                    {...register("trip.venue")}
                  />
                  <p className="mt-1.5 text-[12px] text-[var(--jc-muted)]">
                    Landing feasibility and local clearances are checked by the operator after inquiry.
                  </p>
                </div>

                {watchedService === "helicopter" && (
                  <div>
                    <span className="block text-[13px] font-semibold text-[var(--jc-ink)]">
                      Engine preference
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {ENGINE_CHOICES.map((eng) => {
                        const selected = watch("trip.enginePreference") === eng.value;
                        return (
                          <button
                            key={eng.value}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setValue("trip.enginePreference", eng.value)}
                            className={cn(
                              "min-h-10 rounded-full border px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer",
                              selected
                                ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                                : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
                            )}
                          >
                            {eng.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Optional Aircraft Category & Value-Added Services */}
            <div className="space-y-4 rounded-[14px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)]/60 p-4 sm:p-5">
              <fieldset className="border-0 p-0">
                <legend className="text-[13px] font-semibold text-[var(--jc-ink)]">
                  Aircraft category preference{" "}
                  <span className="font-normal text-[var(--jc-muted)]">(optional)</span>
                </legend>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {AIRCRAFT_CATEGORY_OPTIONS.map((cat) => {
                    const active = selectedAircraftCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setSelectedAircraftCategory((prev) => (prev === cat ? "" : cat))
                        }
                        className={cn(
                          "min-h-11 rounded-full border px-3.5 text-[12.5px] font-medium whitespace-nowrap transition-colors cursor-pointer",
                          active
                            ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                            : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
                        )}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="border-0 border-t border-[var(--jc-line-light)] p-0 pt-4">
                <legend className="text-[13px] font-semibold text-[var(--jc-ink)]">
                  Value-added services{" "}
                  <span className="font-normal text-[var(--jc-muted)]">(optional)</span>
                </legend>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {VALUE_ADDED_SERVICE_OPTIONS.map((svc) => {
                    const active = selectedValueAdded.includes(svc);
                    return (
                      <button
                        key={svc}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setSelectedValueAdded((prev) =>
                            prev.includes(svc)
                              ? prev.filter((item) => item !== svc)
                              : [...prev, svc]
                          )
                        }
                        className={cn(
                          "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-[12.5px] font-medium whitespace-nowrap transition-colors cursor-pointer",
                          active
                            ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                            : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
                        )}
                      >
                        {active && (
                          <Check aria-hidden="true" className="size-3 text-[var(--jc-gold)]" />
                        )}
                        <span>{svc}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            {/* Notes */}
            <div>
              <Label
                htmlFor={`${formId}-notes`}
                className="text-[13px] font-semibold text-[var(--jc-ink)]"
              >
                Additional notes{" "}
                <span className="font-normal text-[var(--jc-muted)]">(optional)</span>
              </Label>
              <Textarea
                id={`${formId}-notes`}
                maxLength={1200}
                rows={3}
                aria-invalid={Boolean(errors.trip?.notes)}
                aria-describedby={
                  errors.trip?.notes ? `${formId}-notes-err` : undefined
                }
                placeholder="Luggage details, schedule constraints, or questions for Jayant. Please do not include passport numbers or payment card details."
                className="jc-field mt-1.5 min-h-24 py-3"
                {...register("trip.notes")}
              />
              {errors.trip?.notes?.message && (
                <p
                  id={`${formId}-notes-err`}
                  className="mt-1.5 text-[12.5px] text-[var(--jc-danger)]"
                >
                  {errors.trip.notes.message}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Explicit Unchecked Contact Permission (PRD 10.1 & 10.4) */}
      <div className="mt-6">
        <div className="flex items-start gap-3.5">
          <Checkbox
            id={`${formId}-consent`}
            checked={watchedConsent === true}
            onCheckedChange={(checked) =>
              setValue(
                "consents.inquiryContact",
                (checked === true ? true : undefined) as unknown as true,
                { shouldValidate: true }
              )
            }
            aria-invalid={Boolean(errors.consents?.inquiryContact)}
            aria-describedby={
              errors.consents?.inquiryContact ? `${formId}-consent-err` : undefined
            }
            className="mt-0.5"
          />
          <Label
            htmlFor={`${formId}-consent`}
            className="block text-[13.5px] leading-relaxed font-normal text-[var(--jc-ink)] cursor-pointer"
          >
            I agree that {settings.brandName} (Jayant) may contact me by phone or message about this charter inquiry, as described in the{" "}
            <Link
              href="/privacy"
              className="font-medium text-[var(--jc-teal)] underline underline-offset-4"
            >
              Privacy notice
            </Link>
            . Your contact details are not forwarded to an operating partner without your separate permission.
          </Label>
        </div>
        <p
          id={`${formId}-consent-err`}
          className="mt-1.5 min-h-[1.15rem] pl-8 text-[12.5px] text-[var(--jc-danger)]"
        >
          {errors.consents?.inquiryContact?.message || ""}
        </p>
      </div>

      <div className="mt-4">
        <button
          type="submit"
          disabled={submitState.kind === "submitting"}
          className="jc-btn-teal min-h-[54px] w-full whitespace-nowrap"
        >
          {submitState.kind === "submitting" ? (
            <>
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              <span>Recording inquiry…</span>
            </>
          ) : (
            <span>Request a callback</span>
          )}
        </button>

        <p className="mt-3.5 mb-0 text-[12.5px] leading-relaxed text-[var(--jc-muted)]">
          This submits an inquiry only. Aircraft availability, licensed operator details, and pricing are confirmed separately in your written quote.
        </p>
      </div>
    </form>
  );
}
