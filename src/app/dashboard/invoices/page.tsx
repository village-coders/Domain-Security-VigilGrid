import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Domain } from "@/models/Domain";
import { MAX_DOMAINS_PER_USER } from "@/lib/domain-utils";
import { ensureInitialInvoices, serializeInvoice } from "@/lib/invoice-utils";
import { isAdminUser } from "@/lib/admin";
import { InvoicesClient } from "@/components/dashboard/InvoicesClient";

export const dynamic = "force-dynamic";

export default async function DashboardInvoicesPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  await connectToDatabase();

  const [userDoc, domainCount, invoiceDocs, isAdmin] = await Promise.all([
    User.findById(session.userId)
      .select("name email organization lastLoginIp lastLoginAt")
      .lean(),
    Domain.countDocuments({ userId: session.userId }),
    ensureInitialInvoices(session.userId),
    isAdminUser(session.userId, session.email),
  ]);

  if (!userDoc) {
    redirect("/login");
  }

  const user = {
    id: userDoc._id.toString(),
    name: userDoc.name,
    email: userDoc.email,
    organization: userDoc.organization || "",
    lastLoginIp: userDoc.lastLoginIp || "",
    lastLoginAt: userDoc.lastLoginAt ? userDoc.lastLoginAt.toISOString() : null,
  };

  const quota = {
    used: domainCount,
    limit: MAX_DOMAINS_PER_USER,
    remaining: Math.max(0, MAX_DOMAINS_PER_USER - domainCount),
  };

  const invoices = invoiceDocs.map((doc) => serializeInvoice(doc));

  return (
    <InvoicesClient
      user={user}
      initialInvoices={invoices}
      quota={quota}
      isAdmin={isAdmin}
    />
  );
}
