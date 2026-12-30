"use client";

import { useState } from "react";
import toast from "react-hot-toast";

export default function ContactForm() {
  const [values, setValues] = useState({ name: "", email: "", subject: "", message: "" });
  const update = (event) => setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = (event) => {
    event.preventDefault();
    toast("This demo form isn't connected to an inbox yet. Please email hello@bechedaw.com directly.");
    setValues({ name: "", email: "", subject: "", message: "" });
  };
  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-7">
      <label className="form-control"><span className="label-text mb-2 font-semibold">Your name</span><input name="name" autoComplete="name" maxLength={100} required value={values.name} onChange={update} className="input input-bordered" /></label>
      <label className="form-control"><span className="label-text mb-2 font-semibold">Email address</span><input name="email" autoComplete="email" type="email" maxLength={254} required value={values.email} onChange={update} className="input input-bordered" /></label>
      <label className="form-control"><span className="label-text mb-2 font-semibold">Subject</span><input name="subject" maxLength={120} required value={values.subject} onChange={update} className="input input-bordered" /></label>
      <label className="form-control"><span className="label-text mb-2 font-semibold">Message</span><textarea name="message" rows={5} maxLength={2000} required value={values.message} onChange={update} className="textarea textarea-bordered" /></label>
      <button type="submit" className="btn btn-primary">Prepare message</button>
    </form>
  );
}
