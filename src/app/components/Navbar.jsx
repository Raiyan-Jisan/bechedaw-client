"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiLogOut, FiMenu, FiSearch, FiUser, FiX } from "react-icons/fi";
import { authClient } from "@/lib/auth-client";
import Avatar from "./Avatar";
import Logo from "./Logo";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const user = session?.user;
  const dashboardHref = user?.role === "admin"
    ? "/dashboard/admin"
    : user?.role === "seller"
      ? "/dashboard/seller"
      : "/dashboard/user";
  const profileHref = user?.role === "seller" ? "/dashboard/seller/profile" : user?.role === "admin" ? "/dashboard/admin" : "/dashboard/user/profile";
  const ordersHref = "/dashboard/user/orders";
  const listingsHref = "/dashboard/seller/listings";

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(error.message || "Could not sign out. Please try again.");
        return;
      }
      setMobileOpen(false);
      window.location.assign("/");
    } catch (error) {
      toast.error(error?.message || "Could not sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  };

  const renderLinks = (mobile = false) => (
    <nav
      className={mobile ? "flex flex-col gap-1" : "hidden items-center gap-1 lg:flex"}
      aria-label={mobile ? "Mobile navigation" : "Primary"}
    >
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={mobile ? () => setMobileOpen(false) : undefined}
          aria-current={pathname === link.href ? "page" : undefined}
          className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
            pathname === link.href
              ? "bg-primary/10 text-primary"
              : "text-base-content/75 hover:bg-base-200 hover:text-base-content"
          }`}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-base-300/70 bg-base-100/95 backdrop-blur">
      <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-7">
          <Logo />
          {renderLinks()}
        </div>

        <form
          action="/listings"
          className="hidden min-w-48 max-w-64 flex-1 items-center gap-2 rounded-full border border-base-300 bg-base-200/70 px-4 py-2.5 xl:flex"
          role="search"
        >
          <FiSearch className="h-4 w-4 shrink-0 text-base-content/50" aria-hidden="true" />
          <input
            name="search"
            type="search"
            placeholder="Search the marketplace"
            aria-label="Search listings"
            className="w-full bg-transparent text-sm outline-none placeholder:text-base-content/45"
          />
        </form>

        <div className="hidden items-center gap-3 md:flex">
          {isPending ? (
            <div className="skeleton h-10 w-28 rounded-full" aria-label="Loading account" />
          ) : user ? (
            <div className="dropdown dropdown-end">
              <button
                type="button"
                tabIndex={0}
                className="flex items-center gap-2 rounded-full border border-base-300 bg-base-100 py-1.5 pl-1.5 pr-3 hover:border-primary/40"
                aria-label="Open account menu"
              >
                <Avatar src={user.image} name={user.name} size="sm" />
                <span className="max-w-28 truncate text-sm font-semibold">
                  {user.name || "Your account"}
                </span>
              </button>
              <ul
                tabIndex={0}
                className="menu dropdown-content z-50 mt-2 w-52 rounded-2xl border border-base-300 bg-base-100 p-2 shadow-lg"
              >
                <li className="px-3 py-2 text-xs text-base-content/60">{user.email}</li>
                <li>
                  <Link href={dashboardHref} className="gap-2">
                    <FiUser aria-hidden="true" />
                    Dashboard
                  </Link>
                </li>
                {user?.role === "seller" && <li><Link href={listingsHref}>My listings</Link></li>}
                {["user", "seller"].includes(user?.role) && <li><Link href={ordersHref}>My orders</Link></li>}
                <li><Link href={profileHref}>Profile settings</Link></li>
                <li>
                  <button type="button" onClick={handleSignOut} disabled={signingOut}>
                    <FiLogOut aria-hidden="true" />
                    {signingOut ? "Signing out…" : "Sign out"}
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <>
              <Link href="/sign-in" className="rounded-full px-4 py-2 text-sm font-semibold hover:bg-base-200">
                Sign in
              </Link>
              <Link href="/sign-up" className="btn btn-primary btn-sm rounded-full px-5">
                Create account
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          className="btn btn-ghost btn-square btn-sm lg:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-base-300 bg-base-100 px-4 py-4 lg:hidden">
          {renderLinks(true)}
          <form action="/listings" className="mt-4 flex items-center gap-2 rounded-xl border border-base-300 bg-base-200/70 px-3 py-2.5" role="search">
            <FiSearch className="h-4 w-4 text-base-content/50" aria-hidden="true" />
            <input
              name="search"
              type="search"
              placeholder="Search listings"
              aria-label="Search listings"
              className="w-full bg-transparent text-sm outline-none"
            />
            <button type="submit" className="text-sm font-semibold text-primary">Search</button>
          </form>
          <div className="mt-4 border-t border-base-200 pt-4">
            {isPending ? (
              <div className="skeleton h-10 w-full rounded-lg" aria-label="Loading account" />
            ) : user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Avatar src={user.image} name={user.name} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{user.name || "Your account"}</p>
                    <p className="truncate text-xs text-base-content/60">{user.email}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link href={dashboardHref} onClick={() => setMobileOpen(false)} className="btn btn-primary btn-sm">
                    Dashboard
                  </Link>
                  {user?.role === "seller" && <Link href={listingsHref} onClick={() => setMobileOpen(false)} className="btn btn-outline btn-sm">My listings</Link>}
                  {["user", "seller"].includes(user?.role) && <Link href={ordersHref} onClick={() => setMobileOpen(false)} className="btn btn-outline btn-sm">My orders</Link>}
                  <Link href={profileHref} onClick={() => setMobileOpen(false)} className="btn btn-outline btn-sm">Profile settings</Link>
                  <button type="button" onClick={handleSignOut} disabled={signingOut} className="btn btn-outline btn-sm">
                    {signingOut ? "Signing out…" : "Sign out"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/sign-in" onClick={() => setMobileOpen(false)} className="btn btn-outline btn-sm">Sign in</Link>
                <Link href="/sign-up" onClick={() => setMobileOpen(false)} className="btn btn-primary btn-sm">Join Bechedaw</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
