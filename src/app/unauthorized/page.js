import Link from "next/link";
import { FiShield } from "react-icons/fi";

export const metadata = {
  title: "Access unavailable | Bechedaw.com",
};

export default function UnauthorizedPage() {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/20 text-primary"><FiShield className="h-8 w-8" aria-hidden="true" /></span>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-secondary">Access unavailable</p>
      <h1 className="mt-3 font-heading text-3xl font-semibold">This area isn’t available to your account.</h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-base-content/65">Sign in with an account that has the required access, or return to browsing the marketplace.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3"><Link href="/sign-in" className="btn btn-primary rounded-full px-6">Sign in</Link><Link href="/listings" className="btn btn-outline rounded-full">Browse listings</Link></div>
    </section>
  );
}
