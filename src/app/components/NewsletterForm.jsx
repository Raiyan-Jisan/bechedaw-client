"use client";

import toast from "react-hot-toast";

export default function NewsletterForm() {
  const submit = (event) => {
    event.preventDefault();
    toast("Newsletter subscriptions are not connected yet. Email hello@bechedaw.com for launch updates.");
    event.currentTarget.reset();
  };
  return (
    <form onSubmit={submit} className="mt-4 flex gap-2">
      <label className="sr-only" htmlFor="newsletter-email">Email address</label>
      <input id="newsletter-email" type="email" placeholder="Your email" className="input input-bordered input-sm min-w-0 flex-1 rounded-full" required maxLength={254} />
      <button type="submit" className="btn btn-primary btn-sm rounded-full">Notify me</button>
    </form>
  );
}
