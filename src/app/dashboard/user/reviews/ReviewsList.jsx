"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import { formatDate } from "@/lib/format";

export default function ReviewsList() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest("/api/reviews/mine?page=1&limit=50");
      setReviews(data.reviews || []);
    } catch (error) {
      toast.error(error?.message || "Could not load your reviews.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  if (loading) return <div className="skeleton h-32 rounded-2xl" aria-busy="true" />;
  if (!reviews.length) return <div className="rounded-2xl border border-dashed border-base-300 p-10 text-center text-sm text-base-content/60">Reviews for your delivered orders will appear here.</div>;
  return <div className="space-y-3">{reviews.map((review) => <article key={review._id} className="rounded-2xl border border-base-300 bg-base-100 p-5"><div className="flex items-start justify-between gap-4"><span className="font-semibold">{review.rating} / 5</span><time className="text-xs text-base-content/50">{formatDate(review.createdAt)}</time></div><p className="mt-2 text-sm leading-6">{review.comment}</p><p className="mt-3 text-xs text-base-content/50">Order {review.orderId}</p></article>)}</div>;
}
