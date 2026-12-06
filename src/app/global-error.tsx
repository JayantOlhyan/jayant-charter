"use client";

import { useEffect } from "react";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Root-level catastrophic 500 fallback when RootLayout itself fails.
 * Renders standalone HTML/body with inline styles matching the DESIGN.md palette
 * so recovery controls stay legible even if stylesheet bundles fail to load.
 */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error("[global-error]", {
      name: error?.name || "Error",
      digest: error?.digest ?? null,
    });
  }, [error]);

  return (
    <html lang="en">
      <head>
        <title>Service Temporarily Unavailable | Jayant Charter</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#fff8ed",
          color: "#181413",
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          padding: "24px",
        }}
      >
        <main
          role="alert"
          style={{
            width: "100%",
            maxWidth: "620px",
            borderRadius: "16px",
            border: "1px solid rgba(49, 39, 38, 0.16)",
            backgroundColor: "#f3ece0",
            padding: "36px 28px",
            boxSizing: "border-box",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "13px",
              fontWeight: 600,
              color: "#635b57",
            }}
          >
            Jayant Charter — Status 500
          </p>
          <h1
            style={{
              margin: "12px 0 0",
              fontSize: "clamp(1.6rem, 4vw, 2.4rem)",
              lineHeight: 1.12,
              fontWeight: 600,
              color: "#181413",
            }}
          >
            Service temporarily unavailable.
          </h1>
          <p
            style={{
              margin: "16px 0 0",
              fontSize: "15px",
              lineHeight: 1.6,
              color: "#635b57",
            }}
          >
            An unexpected interruption prevented this page from rendering. Try
            reloading or return to the main charter desk.
          </p>

          {error?.digest && (
            <p
              style={{
                margin: "16px 0 0",
                display: "inline-block",
                padding: "6px 10px",
                borderRadius: "4px",
                border: "1px solid rgba(49, 39, 38, 0.18)",
                backgroundColor: "#fffcf7",
                fontSize: "13px",
                fontVariantNumeric: "tabular-nums",
                color: "#635b57",
              }}
            >
              Reference: {error.digest}
            </p>
          )}

          <div
            style={{
              marginTop: "28px",
              display: "flex",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <button
              type="button"
              onClick={() => reset()}
              style={{
                minHeight: "48px",
                padding: "0 24px",
                borderRadius: "999px",
                border: "1px solid #312726",
                backgroundColor: "#312726",
                color: "#fff8ed",
                fontSize: "15px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            {/* Native anchor tags are intentional in global-error since RootLayout and router context have failed */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: "48px",
                padding: "0 24px",
                borderRadius: "999px",
                border: "1px solid rgba(49, 39, 38, 0.34)",
                backgroundColor: "#fffcf7",
                color: "#181413",
                fontSize: "15px",
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              Return home
            </a>
            <a
              href="/inquire"
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: "48px",
                padding: "0 24px",
                borderRadius: "999px",
                border: "1px solid rgba(49, 39, 38, 0.34)",
                backgroundColor: "#fffcf7",
                color: "#181413",
                fontSize: "15px",
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              Inquiry desk
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
