"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, MessageCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import type { PublicCatalogueAircraft } from "@/lib/aircraft-catalogue";

interface WhatsAppHandoffDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  aircraft: PublicCatalogueAircraft;
  whatsappChannelUrl: string | null;
  defaultSummary?: string;
}

export function WhatsAppHandoffDialog({
  open,
  onOpenChange,
  aircraft,
  whatsappChannelUrl,
  defaultSummary,
}: WhatsAppHandoffDialogProps) {
  const initialDraft =
    defaultSummary ||
    `Charter Inquiry Brief (Draft)\n\nAircraft reference: ${aircraft.displayTitle} (${aircraft.classification})\nRoute: [Origin to Destination]\nPreferred date: [Date]\nPassengers & bags: [Count]\n\nPlease verify route feasibility, operator availability, and written pricing. (Ref: /fleet/${aircraft.slug})`;

  const [message, setMessage] = useState(initialDraft);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // textarea remains editable and selectable
    }
  };

  const handleOpenWhatsApp = () => {
    const encoded = encodeURIComponent(message);
    const targetUrl = whatsappChannelUrl
      ? `${whatsappChannelUrl}${whatsappChannelUrl.includes("?") ? "&" : "?"}text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5 text-[var(--jc-ink)] sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-serif text-[22px] text-[var(--jc-ink)]">
            <MessageCircle aria-hidden="true" className="size-5 text-[var(--jc-studio-champagne)]" />
            <span>Editable WhatsApp brief</span>
          </DialogTitle>
          <DialogDescription className="text-[13.5px] text-[var(--jc-muted)]">
            Review or edit this message before opening WhatsApp. Nothing is sent automatically.
          </DialogDescription>
        </DialogHeader>

        {!whatsappChannelUrl && (
          <p className="m-0 rounded-[4px] border border-[var(--jc-line-strong)] bg-[var(--jc-stone)] px-3 py-2 text-[12.5px] text-[var(--jc-muted)]">
            No Jayant Charter WhatsApp desk number is configured yet. Opening WhatsApp will not send a message to the desk automatically — copy this brief or use Check availability on this site.
          </p>
        )}

        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={7}
          aria-label="Editable WhatsApp inquiry brief"
          className="jc-field text-[13.5px] leading-relaxed"
        />

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className={
              whatsappChannelUrl
                ? "jc-btn-outline-dark !min-h-11 !px-4 !text-[13px]"
                : "jc-btn-teal !min-h-11 !px-4 !text-[13px]"
            }
          >
            {copied ? (
              <>
                <Check aria-hidden="true" className="size-4 text-[var(--jc-gold)]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy aria-hidden="true" className="size-4" />
                <span>Copy brief</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleOpenWhatsApp}
            className={
              whatsappChannelUrl
                ? "jc-btn-teal !min-h-11 !px-4 !text-[13px]"
                : "jc-btn-outline-dark !min-h-11 !px-4 !text-[13px]"
            }
          >
            <ExternalLink aria-hidden="true" className="size-4" />
            <span>
              {whatsappChannelUrl
                ? "Open WhatsApp"
                : "Open WhatsApp (select recipient)"}
            </span>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
