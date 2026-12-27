/**
 * CLI-only script to create or update a Super Admin account directly in MongoDB.
 * Usage:
 *   node scripts/create-admin.mjs "Super Admin" "admin@accessguard.io" "YourStrongPassword123"
 */
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvLocal();

const [name, rawEmail, password] = process.argv.slice(2);
if (!name || !rawEmail || !password) {
  console.error(
    'Usage: node scripts/create-admin.mjs "<Name>" "<Email>" "<Password>"'
  );
  process.exit(1);
}

const email = rawEmail.trim().toLowerCase();
const mongoUri =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/vigilgrid";

const AdminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["superadmin", "admin"], default: "superadmin" },
    lastLoginIp: { type: String, default: "" },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

const Admin = mongoose.models.Admin || mongoose.model("Admin", AdminSchema);

async function main() {
  await mongoose.connect(mongoUri);
  const passwordHash = await bcrypt.hash(password, 12);

  const doc = await Admin.findOneAndUpdate(
    { email },
    {
      $set: {
        name: name.trim(),
        email,
        passwordHash,
        role: "superadmin",
      },
    },
    { upsert: true, new: true }
  );

  console.log(`Super Admin ready: ${doc.name} <${doc.email}> (role: ${doc.role})`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Failed to create admin:", err);
  process.exit(1);
});
