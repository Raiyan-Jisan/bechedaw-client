import Link from "next/link";
import { FiCompass } from "react-icons/fi";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <FiCompass className="h-8 w-8" aria-hidden="true" />
      </div>
      <p className="font-heading text-6xl font-semibold text-primary">404</p>
      <h1 className="mt-3 font-heading text-2xl font-semibold sm:text-3xl">This page took a wrong turn.</h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-base-content/65">
        The page you're looking for isn't here. Let's find you something good instead.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary rounded-full px-6">Back home</Link>
        <Link href="/listings" className="btn btn-outline rounded-full border-base-300 px-6">Browse listings</Link>
      </div>
    </section>
  );
}
