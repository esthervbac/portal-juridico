import { Suspense } from "react";
import { PortalShell } from "@/components/layout/PortalShell";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <PortalShell role="CLIENT">{children}</PortalShell>
    </Suspense>
  );
}
