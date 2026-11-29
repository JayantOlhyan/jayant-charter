"use client";

import { usePathname, useRouter } from "next/navigation";

/**
 * Clears the session intro flag and replays the opening brand animation on /.
 */
export function ReplayIntroButton() {
  const pathname = usePathname();
  const router = useRouter();

  const handleReplay = () => {
    try {
      window.sessionStorage.removeItem("jc_intro_seen");
      window.sessionStorage.removeItem("jc_altimeter_seen");
    } catch {
      // ignore private-mode storage restrictions
    }

    if (pathname === "/") {
      window.scrollTo({ top: 0, behavior: "instant" });
      window.dispatchEvent(new CustomEvent("jc:replay-intro"));
      return;
    }

    router.push("/");
  };

  return (
    <button
      type="button"
      onClick={handleReplay}
      className="py-1 transition-colors hover:text-[var(--jc-ivory)] cursor-pointer"
    >
      Replay intro
    </button>
  );
}
