import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth-server";
import ProfilePanel from "@/app/dashboard/ProfilePanel";

export const dynamic = "force-dynamic";

export default async function SellerProfilePage() {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  if (user.role !== "seller") redirect("/unauthorized");
  return <section className="space-y-6"><header><p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Seller account</p><h1 className="mt-3 font-heading text-4xl font-semibold">Profile settings</h1></header><ProfilePanel user={user} /></section>;
}
