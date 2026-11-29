interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Single source-of-truth JSON-LD script renderer for all Schema.org structured data.
 * Escapes "<" characters to prevent script tag breakout in serialized JSON.
 */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
