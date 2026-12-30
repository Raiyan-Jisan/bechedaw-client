import { getServerUser } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }) {
  const user = await getServerUser();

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

  return children;
}
