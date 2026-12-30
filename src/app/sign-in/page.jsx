"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getSafeCallback(raw) {
  if (!raw || typeof raw !== "string") return "/dashboard";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/dashboard";
  return raw;
}

function SignInForm() {
  const searchParams = useSearchParams();
  const callbackUrl = getSafeCallback(searchParams.get("callbackUrl"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      toast.error("Enter a valid email address.");
      return;
    }
    if (!password) {
      toast.error("Enter your password.");
      return;
    }

    setLoading(true);
    let navigating = false;
    try {
      const { error } = await authClient.signIn.email({ email: cleanEmail, password });
      if (error) {
        toast.error(error.message || "Could not sign in.");
        return;
      }
      navigating = true;
      window.location.assign(callbackUrl);
    } catch (error) {
      toast.error(error?.message || "Could not sign in.");
    } finally {
      if (!navigating) setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="rounded-[2rem] border border-base-300 bg-base-100 p-7 shadow-sm sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Welcome back</p>
        <h1 className="mt-3 font-heading text-3xl font-semibold">Sign in to Bechedaw</h1>
        <p className="mt-2 text-sm text-base-content/65">
          New here? <Link href="/sign-up" className="font-semibold text-primary hover:underline">Create an account</Link>
        </p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
          <label className="form-control">
            <span className="label-text mb-2 font-semibold">Email address</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="input input-bordered w-full"
              required
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-2 font-semibold">Password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input input-bordered w-full"
              required
            />
          </label>
          <button type="submit" className="btn btn-primary w-full rounded-xl" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default function SignInPage() {
  return <Suspense fallback={<div className="min-h-[40vh]" />}><SignInForm /></Suspense>;
}
