import { getSession } from "@/lib/auth";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { DocsClient } from "@/components/site/DocsClient";

export const metadata = {
  title: "Documentation — Access Guards Domain Security",
  description:
    "Complete developer documentation, REST API reference, key rotation guide, and interactive Live API Tester for Access Guards.",
};

export default async function DocsPage() {
  const session = await getSession();
  const isAuthenticated = Boolean(session);

  return (
    <div className="min-h-screen bg-white text-[#0b0f17] selection:bg-emerald-600 selection:text-white">
      <SiteHeader isAuthenticated={isAuthenticated} />
      <DocsClient isAuthenticated={isAuthenticated} />
      <SiteFooter />
    </div>
  );
}
