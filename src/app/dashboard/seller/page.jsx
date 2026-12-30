import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth-server";
import DashboardOverview from "@/app/dashboard/DashboardOverview";

export const dynamic = "force-dynamic";

const STATUS_COPY = {
  pending: {
    title: "Your seller application is under review.",
    description: "You can sign in and check this page while our team reviews your details. Seller tools unlock after approval.",
  },
  approved: {
    title: "Your seller account is approved.",
    description: "You’re ready to start sharing good finds on Bechedaw. Seller tools will appear here as they become available.",
  },
  rejected: {
    title: "Your seller application was not approved.",
    description: "You can contact support for guidance or continue browsing Bechedaw as a buyer.",
  },
};

export default async function SellerDashboardPage() {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  if (user.role === "admin") redirect("/dashboard");
  if (user.role !== "seller") redirect("/dashboard/user/become-seller");

  const status = user.sellerStatus || "pending";
  const content = STATUS_COPY[status] || STATUS_COPY.pending;

  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Seller account</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold">Your application status</h1>
      <div className="mt-8 rounded-3xl border border-base-300 bg-base-100 p-7 sm:p-10">
        <span className={`badge ${status === "approved" ? "badge-success" : status === "rejected" ? "badge-error" : "badge-warning"}`}>
          {status}
        </span>
        <h2 className="mt-5 font-heading text-2xl font-semibold">{content.title}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-base-content/65">{content.description}</p>
        {status === "approved" && (
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/dashboard/seller/listings" className="btn btn-primary rounded-full px-6">Manage listings</Link>
            <Link href="/dashboard/seller/sales" className="btn btn-outline rounded-full">Sales and shipping</Link>
          </div>
        )}
        {status === "approved" && <div className="mt-10"><DashboardOverview role="seller" /></div>}
        <Link href="/listings" className="btn btn-primary mt-7 rounded-full px-6">Browse listings</Link>
      </div>
    </section>
  );
}
