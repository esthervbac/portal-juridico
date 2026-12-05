import { PortalShell } from "@/components/layout/PortalShell";

export default function OfficeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PortalShell role="ADMIN">{children}</PortalShell>;
}
