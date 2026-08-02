import { requireRole, STAFF_ROLES } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/sidebar";
import { LogoutButton } from "@/components/app/logout-button";

// Server-side authorization is the real boundary here (this check, plus RLS
// on every table). Hiding admin nav links client-side would not be enough.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(STAFF_ROLES, "/admin");

  return (
    <div className="flex min-h-screen bg-cloud-50">
      <AdminSidebar roles={user.roles} />
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-navy-100 bg-white px-6 py-4">
          <p className="text-sm text-navy-400">
            Connecté·e en tant que <span className="font-semibold text-navy-500">{user.email}</span>
          </p>
          <LogoutButton />
        </header>
        <main className="flex-1 px-6 py-8">{children}</main>
      </div>
    </div>
  );
}
