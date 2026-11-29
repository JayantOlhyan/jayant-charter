import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jayant Charter",
    short_name: "Jayant Charter",
    description:
      "Worldwide private jets, group airliners, helicopters, and bespoke charter desk.",
    start_url: "/",
    display: "standalone",
    background_color: "#101C2C",
    theme_color: "#101C2C",
    icons: [
      {
        src: "/brand/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/brand/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
