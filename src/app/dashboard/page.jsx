import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  if (user.role === "admin") redirect("/dashboard/admin/sellers");
  if (user.role === "seller") redirect("/dashboard/seller");
  redirect("/dashboard/user");
}
