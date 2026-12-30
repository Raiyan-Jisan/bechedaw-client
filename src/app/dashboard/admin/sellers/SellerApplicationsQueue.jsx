"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";

export default function SellerApplicationsQueue() {
  const [applications, setApplications] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState("");

  const loadApplications = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest(`/api/seller-applications/admin?page=${page}&limit=8`);
      setApplications(data.applications || []);
      setTotalPages(data.totalPages || 0);
    } catch (error) {
      toast.error(error?.message || "Could not load seller applications.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleDocument = async (application) => {
    const preview = window.open("about:blank", "_blank");
    try {
      const blob = await apiRequest(
        `/api/seller-applications/admin/${encodeURIComponent(application._id)}/document`,
        { responseType: "blob" },
      );
      const url = URL.createObjectURL(blob);
      if (preview) {
        preview.location.href = url;
      } else {
        const link = document.createElement("a");
        link.href = url;
        link.download = "seller-application-document";
        link.click();
      }
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      preview?.close();
      toast.error(error?.message || "Could not open the identity document.");
    }
  };

  const handleReview = async (application, status) => {
    const action = status === "approved" ? "approve" : "reject";
    if (!window.confirm(`${action[0].toUpperCase()}${action.slice(1)} ${application.userName || "this seller"}?`)) return;
    setWorkingId(application._id);
    try {
      await apiRequest(`/api/seller-applications/admin/${encodeURIComponent(application._id)}`, {
        method: "PATCH",
        body: { status },
      });
      toast.success(`Seller application ${status}.`);
      await loadApplications();
    } catch (error) {
      toast.error(error?.message || `Could not ${action} this application.`);
    } finally {
      setWorkingId("");
    }
  };

  if (loading) {
    return <div className="mt-8 space-y-3" aria-busy="true">{[1, 2, 3].map((item) => <div key={item} className="skeleton h-36 rounded-2xl" />)}</div>;
  }

  return (
    <div className="mt-8">
      {applications.length === 0 ? (
        <div className="rounded-2xl border border-base-300 bg-base-100 p-8 text-center">
          <h2 className="font-heading text-xl font-semibold">No applications need review.</h2>
          <p className="mt-2 text-sm text-base-content/60">New seller applications will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((application) => (
            <article key={application._id} className="rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-5 md:flex-row">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-widest text-accent">
                    {application.applicationType === "registration" ? "Seller sign-up" : "Business application"}
                  </p>
                  <h2 className="mt-2 font-heading text-xl font-semibold">{application.businessName || application.userName || "Seller applicant"}</h2>
                  <p className="mt-1 text-sm text-base-content/60">{application.userName} · {application.userEmail}</p>
                  {application.businessDescription && (
                    <p className="mt-3 max-w-2xl whitespace-pre-wrap text-sm leading-6 text-base-content/75">{application.businessDescription}</p>
                  )}
                  <p className="mt-3 text-xs text-base-content/50">
                    Submitted {application.createdAt ? new Date(application.createdAt).toLocaleDateString() : "recently"}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-start gap-2">
                  {application.documentType ? (
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => handleDocument(application)}>
                      View ID ({Math.ceil(application.documentSize / 1024)} KB)
                    </button>
                  ) : (
                    <span className="badge badge-ghost">No document</span>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleReview(application, "approved")}
                    disabled={workingId === application._id}
                  >
                    {workingId === application._id ? "Saving…" : "Approve"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-error btn-sm"
                    onClick={() => handleReview(application, "rejected")}
                    disabled={workingId === application._id}
                  >
                    Reject
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page <= 1}>Previous</button>
          <span className="text-sm text-base-content/60">Page {page} of {totalPages}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setPage((value) => Math.min(totalPages, value + 1))} disabled={page >= totalPages}>Next</button>
        </div>
      )}
    </div>
  );
}
