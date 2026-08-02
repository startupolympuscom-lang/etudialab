/**
 * Bootstraps the first EtudiaLab super_admin. Server-only, run manually:
 *   npm run bootstrap:admin
 *
 * - Creates the Supabase Auth user if it doesn't already exist.
 * - Ensures the profile row exists (the DB trigger normally does this).
 * - Grants the super_admin role.
 * - Never overwrites an existing administrator — if any super_admin already
 *   exists, the script refuses to run.
 * - If BOOTSTRAP_ADMIN_PASSWORD is not set, generates a strong temporary
 *   password and prints it ONLY to this terminal, once.
 */
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { asWritePayload, type Database, type ProfileInsert, type UserRoleInsert } from "../src/lib/database.types";

function loadDotEnvLocal() {
  const path = resolve(process.cwd(), ".env.local");
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) process.env[key] = value;
  }
}

function generateStrongPassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnpqrstuvwxyz";
  const digits = "23456789";
  const symbols = "!@#$%^&*-_+=";
  const all = upper + lower + digits + symbols;
  const pick = (set: string) => set[randomBytes(1)[0] % set.length];

  let password = pick(upper) + pick(lower) + pick(digits) + pick(symbols);
  const bytes = randomBytes(16);
  for (let i = 0; i < bytes.length; i++) password += all[bytes[i] % all.length];
  return password
    .split("")
    .sort(() => (randomBytes(1)[0] % 2 === 0 ? -1 : 1))
    .join("");
}

type AdminClient = ReturnType<typeof createClient<Database>>;

// NOTE: each of these has an explicit return type annotation on purpose —
// see the equivalent comment in src/lib/auth.ts.
async function superAdminAlreadyExists(admin: AdminClient): Promise<boolean> {
  const { data, error } = await admin.from("user_roles").select("user_id").eq("role", "super_admin").limit(1);
  if (error) {
    console.error("Could not check for an existing super_admin:", error.message);
    console.error("Have the migrations in supabase/migrations been applied to this project yet?");
    process.exit(1);
  }
  return (data ?? []).length > 0;
}

async function upsertAdminProfile(admin: AdminClient, userId: string): Promise<string | null> {
  const payload: ProfileInsert = { id: userId, first_name: "Admin", last_name: "EtudiaLab", onboarding_completed: true };
  const { error } = await admin.from("profiles").upsert(asWritePayload(payload), { onConflict: "id" });
  return error ? error.message : null;
}

async function grantSuperAdminRole(admin: AdminClient, userId: string): Promise<string | null> {
  const payload: UserRoleInsert = { user_id: userId, role: "super_admin" };
  const { error } = await admin.from("user_roles").upsert(asWritePayload(payload), { onConflict: "user_id,role" });
  return error ? error.message : null;
}

async function main() {
  loadDotEnvLocal();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    console.error(
      [
        "\nCannot bootstrap: SUPABASE_SERVICE_ROLE_KEY is not set.",
        "",
        "This script needs the service-role key to create the first admin",
        "user via the Supabase Auth Admin API. It is never sent to the",
        "browser and is only used here, locally.",
        "",
        "1. Get it from Supabase Dashboard > Project Settings > API > service_role key.",
        "2. Add it to .env.local as SUPABASE_SERVICE_ROLE_KEY=... (do not commit this file).",
        "3. Re-run: npm run bootstrap:admin",
        "",
        "If you cannot use the service role key, create the admin manually instead:",
        "1. Supabase Dashboard > Authentication > Users > Add user (set email + password, confirm email).",
        "2. Supabase Dashboard > SQL Editor, run:",
        "     insert into public.user_roles (user_id, role)",
        "     values ('<the new user's UUID from step 1>', 'super_admin');",
        "3. Sign in at /login with that email and password, then visit /admin.\n",
      ].join("\n")
    );
    process.exit(1);
  }

  const admin = createClient<Database>(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Refuse to run if an admin already exists anywhere in the system.
  if (await superAdminAlreadyExists(admin)) {
    console.log(
      "\nA super_admin already exists for this project. Bootstrap will not overwrite it.\n" +
        "Ask an existing super_admin to grant roles via /admin/users, or use the Supabase\n" +
        "Dashboard (Authentication > Users) to reset that account's password.\n"
    );
    process.exit(0);
  }

  const email = process.env.BOOTSTRAP_ADMIN_EMAIL || "admin@etudialab.local";
  const providedPassword = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  const password = providedPassword || generateStrongPassword();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  // Find or create the auth user.
  let userId: string | null = null;
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { first_name: "Admin", last_name: "EtudiaLab", account_type: "student" },
  });

  if (createErr) {
    const alreadyExists = /already.*(registered|exists)/i.test(createErr.message);
    if (!alreadyExists) {
      console.error("Failed to create admin auth user:", createErr.message);
      process.exit(1);
    }
    // User exists already (e.g. re-run after a partial failure) — look it up.
    let page = 1;
    while (!userId) {
      const { data: list, error: listErr } = await admin.auth.admin.listUsers({ page, perPage: 200 });
      if (listErr) {
        console.error("Failed to look up existing user:", listErr.message);
        process.exit(1);
      }
      const found = list.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
      if (found) {
        userId = found.id;
        break;
      }
      if (list.users.length < 200) break;
      page += 1;
    }
    if (!userId) {
      console.error(`User ${email} reportedly exists but could not be found via listUsers.`);
      process.exit(1);
    }
  } else {
    userId = created.user.id;
  }

  // Ensure the profile row exists (the on_auth_user_created trigger normally
  // creates it, but we upsert defensively in case bootstrap ever runs before
  // migrations attach the trigger, or against a pre-existing user).
  const profileErr = await upsertAdminProfile(admin, userId);
  if (profileErr) {
    console.error("Failed to upsert admin profile:", profileErr);
    process.exit(1);
  }

  const roleErr = await grantSuperAdminRole(admin, userId);
  if (roleErr) {
    console.error("Failed to grant super_admin role:", roleErr);
    process.exit(1);
  }

  console.log("\n==============================================");
  console.log(" EtudiaLab — first administrator created");
  console.log("==============================================");
  console.log(` Admin URL : ${siteUrl}/admin`);
  console.log(` Email     : ${email}`);
  if (!providedPassword) {
    console.log(` Password  : ${password}  (temporary — change it immediately after first login)`);
  } else {
    console.log(" Password  : (the value you set in BOOTSTRAP_ADMIN_PASSWORD)");
  }
  console.log("==============================================\n");
}

main().catch((err) => {
  console.error("Unexpected error while bootstrapping admin:", err);
  process.exit(1);
});
