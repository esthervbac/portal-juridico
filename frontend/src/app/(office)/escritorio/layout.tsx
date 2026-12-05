import { Suspense } from "react";
import { PortalShell } from "@/components/layout/PortalShell";

export default function OfficeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <PortalShell role="ADMIN">{children}</PortalShell>
    </Suspense>
  );
}
