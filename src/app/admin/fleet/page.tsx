import type { Metadata } from "next";
import { getAdminSession } from "@/server/admin-auth";
import {
  getCmsStorageBackend,
  getEffectiveFleetCmsAdminList,
} from "@/server/fleet-cms-store";
import { FleetCmsClient } from "@/features/admin/FleetCmsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Fleet CMS",
  description: "Internal Jayant Charter fleet CMS for operator disclosures, tail registrations, photo galleries, and 3D model slots.",
  robots: { index: false, follow: false },
};

export default async function AdminFleetPage() {
  const session = await getAdminSession();
  const backend = getCmsStorageBackend();
  const items = session.authenticated ? await getEffectiveFleetCmsAdminList() : [];

  return (
    <div>
      <section
        data-nav-theme="dark"
        data-surface="dark"
        className="surface-dark py-12 md:py-16"
      >
        <div className="jc-container">
          <p className="m-0 text-[13px] font-medium text-[var(--jc-gold)]">
            Internal management desk
          </p>
          <h1 className="jc-display-section mt-2 m-0 text-[var(--jc-ivory)]">
            Fleet Catalogue CMS
          </h1>
          <p className="mt-3 max-w-[60ch] text-[15.5px] leading-relaxed text-[var(--jc-ivory-soft)]">
            Manage operator disclosure visibility, DGCA tail registrations, photo galleries, verification notices, and future 3D GLB models across all 17 aircraft landing pages.
          </p>
        </div>
      </section>

      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone py-12 md:py-16"
      >
        <div className="jc-container">
          <FleetCmsClient
            initialAuthenticated={session.authenticated}
            initialActor={session.actor ?? null}
            initialConfig={session.config}
            initialBackend={backend}
            initialItems={items}
          />
        </div>
      </section>
    </div>
  );
}
