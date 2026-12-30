import Link from "next/link";
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import Logo from "./Logo";

function XLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-base-300 bg-base-100">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr_1.2fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-6 text-base-content/65">
              A more thoughtful way to buy and sell pre-loved finds across Bangladesh.
              Good things deserve another go.
            </p>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Bechedaw.com on X"
              className="mt-5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-base-300 text-base-content/75 transition hover:border-primary hover:text-primary"
            >
              <XLogo />
            </a>
          </div>

          <div>
            <h2 className="font-heading text-sm font-bold">Explore</h2>
            <ul className="mt-4 space-y-3 text-sm text-base-content/65">
              <li><Link href="/" className="hover:text-primary">Home</Link></li>
              <li><Link href="/listings" className="hover:text-primary">Browse listings</Link></li>
              <li><Link href="/categories" className="hover:text-primary">Categories</Link></li>
              <li><Link href="/about" className="hover:text-primary">About us</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-heading text-sm font-bold">Your account</h2>
            <ul className="mt-4 space-y-3 text-sm text-base-content/65">
              <li><Link href="/sign-up" className="hover:text-primary">Create an account</Link></li>
              <li><Link href="/sign-in" className="hover:text-primary">Sign in</Link></li>
              <li><Link href="/contact" className="hover:text-primary">Get in touch</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-heading text-sm font-bold">A little note</h2>
            <p className="mt-4 text-sm leading-6 text-base-content/65">
              Get the occasional update when the Bechedaw marketplace opens.
              No spam, just good finds.
            </p>
            <div className="mt-4 flex gap-2">
              <label className="sr-only" htmlFor="newsletter-email">Email address</label>
              <input
                id="newsletter-email"
                type="email"
                placeholder="Your email"
                className="input input-bordered input-sm min-w-0 flex-1 rounded-full"
                disabled
              />
              <button type="button" className="btn btn-primary btn-sm rounded-full" disabled>
                Soon
              </button>
            </div>
            <p className="mt-2 text-xs text-base-content/50">Newsletter sign-up is coming soon.</p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-base-300 pt-6 text-xs text-base-content/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Bechedaw.com. All rights reserved.</p>
          <div className="flex flex-wrap gap-5">
            <span className="flex items-center gap-2"><FiMail aria-hidden="true" /> hello@bechedaw.com</span>
            <span className="flex items-center gap-2"><FiPhone aria-hidden="true" /> +880 1700-000000</span>
            <span className="flex items-center gap-2"><FiMapPin aria-hidden="true" /> Dhaka, Bangladesh</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
