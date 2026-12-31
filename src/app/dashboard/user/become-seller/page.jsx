"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiFileText } from "react-icons/fi";
import { apiRequest } from "@/lib/api";

const DOCUMENT_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
const MAX_DOCUMENT_BYTES = 4 * 1024 * 1024;

export default function BecomeSellerPage() {
  const [application, setApplication] = useState(null);
  const [sellerStatus, setSellerStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [document, setDocument] = useState(null);

  const loadApplication = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest("/api/seller-applications/mine");
      setApplication(data.application);
      setSellerStatus(data.sellerStatus);
      if (data.application) {
        setBusinessName(data.application.businessName || "");
        setBusinessDescription(data.application.businessDescription || "");
      }
    } catch (error) {
      toast.error(error?.message || "Could not load your seller application.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApplication();
  }, [loadApplication]);

  const handleDocumentChange = (event) => {
    const file = event.target.files?.[0] || null;
    if (!file) return;
    if (!DOCUMENT_TYPES.has(file.type)) {
      event.target.value = "";
      toast.error("Choose a JPG, PNG, WEBP or PDF document.");
      return;
    }
    if (file.size === 0 || file.size > MAX_DOCUMENT_BYTES) {
      event.target.value = "";
      toast.error("Choose a non-empty document no larger than 4 MB.");
      return;
    }
    setDocument(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!businessName.trim() || !businessDescription.trim() || !document) {
      toast.error("Complete the business details and attach your identity document.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("businessName", businessName.trim());
      formData.append("businessDescription", businessDescription.trim());
      formData.append("document", document);
      const data = await apiRequest("/api/seller-applications", {
        method: "POST",
        body: formData,
        isFormData: true,
      });
      setApplication(data.application);
      setSellerStatus(data.application.status);
      setDocument(null);
      toast.success("Your seller application was submitted.");
    } catch (error) {
      toast.error(error?.message || "Could not submit your seller application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <section className="mx-auto max-w-3xl px-4 py-16" aria-busy="true"><div className="skeleton h-64 rounded-3xl" /></section>;
  }

  if (application?.status === "pending" || sellerStatus === "pending") {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Seller application</p>
        <div className="mt-4 rounded-3xl border border-accent/40 bg-base-100 p-7 sm:p-10">
          <span className="badge badge-warning">Pending review</span>
          <h1 className="mt-5 font-heading text-3xl font-semibold">Thanks for applying.</h1>
          <p className="mt-3 text-sm leading-6 text-base-content/65">
            Your application is with our team. We’ll update your account when it has been reviewed.
          </p>
          <Link href="/dashboard/user" className="btn btn-primary mt-7 rounded-full px-6">Back to account</Link>
        </div>
      </section>
    );
  }

  if (application?.status === "approved" || sellerStatus === "approved") {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Seller application</p>
        <h1 className="mt-3 font-heading text-3xl font-semibold">Your seller account is approved.</h1>
        <Link href="/dashboard/seller" className="btn btn-primary mt-7 rounded-full px-6">Open seller account</Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Become a seller</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold">Tell us about your business.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-base-content/65">
        Share a few details and attach an identity document. It is stored privately and only administrators can review it.
      </p>
      {application?.status === "rejected" && (
        <p className="mt-6 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm">
          Your previous application was not approved. You can submit an updated application.
        </p>
      )}
      <form onSubmit={handleSubmit} className="mt-8 space-y-5 rounded-3xl border border-base-300 bg-base-100 p-6 sm:p-8">
        <label className="form-control">
          <span className="label-text mb-2 font-semibold">Business name</span>
          <input
            value={businessName}
            onChange={(event) => setBusinessName(event.target.value)}
            className="input input-bordered w-full"
            maxLength={100}
            required
          />
        </label>
        <label className="form-control">
          <span className="label-text mb-2 font-semibold">Business description</span>
          <textarea
            value={businessDescription}
            onChange={(event) => setBusinessDescription(event.target.value)}
            className="textarea textarea-bordered min-h-32 w-full"
            maxLength={1000}
            placeholder="What do you plan to sell?"
            required
          />
          <span className="mt-2 text-xs text-base-content/55">At least 10 characters.</span>
        </label>
        <div>
          <label htmlFor="seller-document" className="label-text mb-2 block font-semibold">NID or identity document</label>
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-base-300 p-4">
            <FiFileText className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            <input
              id="seller-document"
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={handleDocumentChange}
              className="file-input file-input-bordered file-input-sm w-full"
              required
              disabled={submitting}
            />
          </div>
          <p className="mt-2 text-xs text-base-content/55">
            JPG, PNG, WEBP or PDF, up to 4 MB. Only administrators can access the uploaded document.
          </p>
          {document && <p className="mt-2 text-sm text-base-content/70">{document.name}</p>}
        </div>
        <button type="submit" className="btn btn-primary rounded-xl px-6" disabled={submitting}>
          {submitting ? "Submitting…" : "Submit for review"}
        </button>
      </form>
    </section>
  );
}
