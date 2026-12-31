import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth-server";
import AdminManagementTable from "@/app/dashboard/admin/AdminManagementTable";

export const dynamic = "force-dynamic";

export default async function AdminTransactionsPage() {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  if (user.role !== "admin") redirect("/unauthorized");
  return <section className="space-y-6"><header><p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Administration</p><h1 className="mt-3 font-heading text-4xl font-semibold">Transactions</h1><p className="mt-2 text-sm text-base-content/60">Search payment records and issue refunds for paid orders.</p></header><AdminManagementTable type="transactions" /></section>;
}
