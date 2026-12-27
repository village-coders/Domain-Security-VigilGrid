import React from "react";
import { getSession } from "@/lib/auth";
import { PresenceHeartbeat } from "@/components/dashboard/PresenceHeartbeat";
import { ImpersonationBanner } from "@/components/dashboard/ImpersonationBanner";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  return (
    <>
      <PresenceHeartbeat />
      {session?.impersonatedBy && (
        <ImpersonationBanner
          targetName={session.name}
          targetEmail={session.email}
          adminName={session.impersonatedBy.name}
        />
      )}
      {children}
    </>
  );
}
