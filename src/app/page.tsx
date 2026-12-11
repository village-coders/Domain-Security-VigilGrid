import { getSession } from "@/lib/auth";
import { LandingInteractive } from "@/components/landing/LandingInteractive";

export default async function HomePage() {
  const session = await getSession();
  return <LandingInteractive isAuthenticated={Boolean(session)} />;
}
