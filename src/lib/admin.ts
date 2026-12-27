import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";

/**
 * Checks whether a signed-in user has Admin privileges.
 * Uses ADMIN_EMAILS (comma-separated) if configured; otherwise treats
 * the first registered workspace owner as Admin.
 */
export async function isAdminUser(
  userId: string,
  email: string
): Promise<boolean> {
  const configured = process.env.ADMIN_EMAILS?.trim();
  if (configured) {
    const allowed = configured
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    return allowed.includes(email.toLowerCase());
  }

  await connectToDatabase();
  const firstUser = await User.findOne({})
    .sort({ createdAt: 1 })
    .select("_id")
    .lean();

  if (!firstUser) return false;
  return firstUser._id.toString() === userId;
}
