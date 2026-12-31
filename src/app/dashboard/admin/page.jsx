import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth-server";
import DashboardOverview from "@/app/dashboard/DashboardOverview";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  if (user.role !== "admin") redirect("/unauthorized");

  return (
    <section className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Marketplace overview</p>
        <h1 className="mt-3 font-heading text-4xl font-semibold">Admin dashboard</h1>
        <p className="mt-2 text-sm text-base-content/60">Marketplace activity, revenue and seller application trends.</p>
      </header>
      <DashboardOverview role="admin" />
    </section>
  );
}
