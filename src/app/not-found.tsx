import type { Metadata } from "next";
import { getMediaAsset } from "@/content/repository";
import { NotFoundFlight } from "@/components/blocks/NotFoundFlight";

export const metadata: Metadata = {
  title: "Page Not Found (404)",
  description:
    "The requested Jayant Charter page could not be found. Return home, inspect aircraft examples, or submit a charter callback inquiry.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  const blueprint = getMediaAsset("hawker-blueprint-planform");
  return (
    <NotFoundFlight
      blueprintPath={blueprint.path}
      blueprintWidth={blueprint.width}
      blueprintHeight={blueprint.height}
    />
  );
}
