import Link from "next/link";
import { getServerUser } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getServerUser();

  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Your Bechedaw account</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold">
        Welcome{user?.name ? `, ${user.name.split(" ")[0]}` : " to Bechedaw"}.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-6 text-base-content/65">
        Your account space is taking shape. Soon you’ll be able to keep track of your finds and the things you pass along.
      </p>
      {user?.role === "seller" && user.sellerStatus === "pending" && (
        <p className="mt-6 rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm">
          Your seller profile is awaiting approval.
        </p>
      )}
      <Link href="/listings" className="btn btn-primary mt-8 rounded-full px-6">Explore listings</Link>
    </section>
  );
}
