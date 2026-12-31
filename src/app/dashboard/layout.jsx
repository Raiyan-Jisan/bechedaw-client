import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth-server";
import NotificationBell from "./NotificationBell";
import Avatar from "@/app/components/Avatar";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }) {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");

  if (user?.isBanned) {
    return (
      <section className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-error">Account restricted</p>
        <h1 className="mt-3 font-heading text-3xl font-semibold">Your account is suspended.</h1>
        <p className="mt-4 max-w-lg text-sm leading-6 text-base-content/65">
          You can’t access account features while this restriction is in place. Contact Bechedaw support if you believe this is a mistake.
        </p>
        <a href="mailto:hello@bechedaw.com" className="btn btn-primary mt-7 rounded-full px-6">Contact support</a>
      </section>
    );
  }

  const role = user.role === "admin" ? "admin" : user.role === "seller" ? "seller" : "user";
  const navigation = role === "admin"
    ? [
      ["Overview", "/dashboard/admin"],
      ["Users", "/dashboard/admin/users"],
      ["Seller applications", "/dashboard/admin/sellers"],
      ["Listings", "/dashboard/admin/listings"],
      ["Categories", "/dashboard/admin/categories"],
      ["Orders", "/dashboard/admin/orders"],
      ["Transactions", "/dashboard/admin/transactions"],
      ["Reviews", "/dashboard/admin/reviews"],
    ]
    : role === "seller"
      ? [
        ["Overview", "/dashboard/seller"],
        ...(user.sellerStatus === "approved" ? [["Listings", "/dashboard/seller/listings"], ["Create listing", "/dashboard/seller/listings/create"], ["Sales", "/dashboard/seller/sales"], ["Purchases", "/dashboard/seller/purchases"]] : []),
        ["Profile", "/dashboard/seller/profile"],
      ]
      : [
        ["Overview", "/dashboard/user"],
        ["Orders", "/dashboard/user/orders"],
        ["Reviews", "/dashboard/user/reviews"],
        ["Wishlist", "/dashboard/user/wishlist"],
        ["Become a seller", "/dashboard/user/become-seller"],
        ["Profile", "/dashboard/user/profile"],
      ];

  return (
    <div className="mx-auto grid min-h-[65vh] max-w-screen-2xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[230px_minmax(0,1fr)] lg:px-8 lg:py-10">
      <aside className="h-fit rounded-2xl border border-base-300 bg-base-100 p-4">
        <p className="px-3 pb-3 text-xs font-bold uppercase tracking-[0.16em] text-secondary">{role} dashboard</p>
        <nav className="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Dashboard navigation">
          {navigation.map(([label, href]) => (
            <Link key={href} href={href} className="shrink-0 rounded-xl px-3 py-2.5 text-sm font-medium text-base-content/70 transition hover:bg-primary/10 hover:text-primary">
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="min-w-0">
        <div className="mb-5 flex items-center justify-between rounded-2xl border border-base-300 bg-base-100 px-4 py-3">
          <div className="flex items-center gap-3">
            <Avatar src={user.profileImage || user.image} name={user.name} size="md" />
            <div><p className="font-heading font-semibold">{user.name}</p><p className="text-xs capitalize text-base-content/55">{role}</p></div>
          </div>
          <NotificationBell role={user.role} />
        </div>
        {children}
      </main>
    </div>
  );
}
