import { getSession } from "@/lib/auth";
import { getLiveBillingSettings } from "@/lib/billing-settings";
import { LandingInteractive } from "@/components/landing/LandingInteractive";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [session, billing] = await Promise.all([
    getSession(),
    getLiveBillingSettings(),
  ]);
  return (
    <LandingInteractive
      isAuthenticated={Boolean(session)}
      tiers={billing.tiers}
    />
  );
}
