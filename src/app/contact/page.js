import Link from "next/link";
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import ContactForm from "./ContactForm";

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">We're here to help</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold sm:text-5xl">Say hello.</h1>
      <p className="mt-4 max-w-xl text-sm leading-6 text-base-content/65">
        Questions about a listing, an order, or selling on Bechedaw? We’re happy to hear from you.
      </p>
      <div className="mt-9 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <ContactForm />
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
        <a href="mailto:hello@bechedaw.com" className="rounded-2xl border border-base-300 bg-base-100 p-5 hover:border-primary/30">
          <FiMail className="h-5 w-5 text-primary" aria-hidden="true" />
          <p className="mt-4 font-heading font-semibold">Email us</p>
          <p className="mt-1 text-sm text-base-content/60">hello@bechedaw.com</p>
        </a>
        <a href="tel:+8801700000000" className="rounded-2xl border border-base-300 bg-base-100 p-5 hover:border-primary/30">
          <FiPhone className="h-5 w-5 text-primary" aria-hidden="true" />
          <p className="mt-4 font-heading font-semibold">Give us a call</p>
          <p className="mt-1 text-sm text-base-content/60">+880 1700-000000</p>
        </a>
        <div className="rounded-2xl border border-base-300 bg-base-100 p-5">
          <FiMapPin className="h-5 w-5 text-primary" aria-hidden="true" />
          <p className="mt-4 font-heading font-semibold">Based in Bangladesh</p>
          <p className="mt-1 text-sm text-base-content/60">Dhaka, Bangladesh</p>
        </div>
        </div>
      </div>
      <p className="mt-8 text-sm text-base-content/60">Want a note when Bechedaw is ready? <Link href="/sign-up" className="font-semibold text-primary hover:underline">Join the community.</Link></p>
    </section>
  );
}
