import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth-server";
import DashboardOverview from "@/app/dashboard/DashboardOverview";

export const dynamic = "force-dynamic";

export default async function UserDashboardPage() {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  if (user.role === "admin") redirect("/dashboard");
  if (user.role === "seller") redirect("/dashboard/seller");

  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Buyer account</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold">
        Welcome{user.name ? `, ${user.name.split(" ")[0]}` : ""}.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-6 text-base-content/65">
        Your Bechedaw account is ready. Explore the marketplace or apply to become a seller.
      </p>
      {user.sellerStatus === "pending" && (
        <p className="mt-6 rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm">
          Your seller application is awaiting review.
        </p>
      )}
      {user.sellerStatus === "rejected" && (
        <p className="mt-6 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm">
          Your previous seller application was not approved. You can submit an updated application.
        </p>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/listings" className="btn btn-primary rounded-full px-6">Explore listings</Link>
        <Link href="/dashboard/user/orders" className="btn btn-outline rounded-full border-base-300 px-6">My orders</Link>
        <Link href="/dashboard/user/wishlist" className="btn btn-outline rounded-full border-base-300 px-6">Wishlist</Link>
        {user.sellerStatus !== "pending" && (
          <Link href="/dashboard/user/become-seller" className="btn btn-outline rounded-full border-base-300 px-6">
            Become a seller
          </Link>
        )}
      </div>
      <div className="mt-10">
        <DashboardOverview role="buyer" />
      </div>
    </section>
  );
}
