"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";

export default function OrderDetails({ id, viewerRole, viewerId }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const markDelivered = async () => {
    setWorking(true);
    try {
      await apiRequest(`/api/orders/${encodeURIComponent(id)}/delivered`, { method: "PATCH" });
      toast.success("Order marked delivered.");
      const data = await apiRequest(`/api/orders/${encodeURIComponent(id)}`);
      setOrder(data.order);
    } catch (error) {
      toast.error(error?.message || "Could not update this order.");
    } finally {
      setWorking(false);
    }
  };
  const submitReview = async (event) => {
    event.preventDefault();
    setReviewing(true);
    try {
      await apiRequest("/api/reviews", {
        method: "POST",
        body: { orderId: id, rating: Number(rating), comment },
      });
      toast.success("Thanks for your review.");
      setOrder((current) => ({ ...current, reviewed: true }));
    } catch (error) {
      toast.error(error?.message || "Could not submit your review.");
    } finally {
      setReviewing(false);
    }
  };
  useEffect(() => {
    apiRequest(`/api/orders/${encodeURIComponent(id)}`)
      .then((data) => setOrder(data.order))
      .catch((error) => toast.error(error?.message || "Could not load this order."))
      .finally(() => setLoading(false));
  }, [id]);
  if (loading) return <div className="skeleton h-56 rounded-2xl" aria-busy="true" />;
  if (!order) return <p className="rounded-2xl border border-base-300 p-6">Order could not be found.</p>;
  const isBuyerViewer = viewerRole !== "admin" && order.buyerId === viewerId;
  const backHref = viewerRole === "admin"
    ? "/dashboard/admin/orders"
    : viewerRole === "seller" && !isBuyerViewer
      ? "/dashboard/seller/sales"
      : "/dashboard/user/orders";
  return (
    <article className="max-w-3xl rounded-2xl border border-base-300 bg-base-100 p-6">
      <div className="flex flex-col gap-5 sm:flex-row">
        {order.listingImage && <img src={order.listingImage} alt="" className="h-36 w-full rounded-xl object-cover sm:w-44" />}
        <div><h2 className="font-heading text-2xl font-semibold">{order.listingTitle}</h2><p className="mt-2 font-semibold text-primary">{formatBDT(order.priceBdt)}</p><p className="mt-2 text-xs text-base-content/55">Placed {formatDate(order.createdAt)}</p><div className="mt-3 flex gap-2"><span className="badge badge-outline capitalize">{order.status}</span><span className="badge badge-outline capitalize">Payment {order.paymentStatus}</span></div></div>
      </div>
      <div className="mt-6 grid gap-4 border-t border-base-300 pt-5 sm:grid-cols-2">
        <div><h3 className="font-semibold">Seller</h3><p className="mt-2 text-sm">{order.sellerName || order.sellerEmail || "Marketplace seller"}</p></div>
        <div><h3 className="font-semibold">Payment</h3><p className="mt-2 text-sm capitalize">{order.paymentStatus}</p></div>
      </div>
      <div className="mt-6 border-t border-base-300 pt-5">
        <h3 className="font-semibold">Order timeline</h3>
        <ol className="mt-3 space-y-2 text-sm text-base-content/70">
          <li>Placed · {formatDate(order.createdAt)}</li>
          {order.shippedAt && <li>Shipped · {formatDate(order.shippedAt)}</li>}
          {order.deliveredAt && <li>Delivered · {formatDate(order.deliveredAt)}</li>}
          {order.refundedAt && <li>Refunded · {formatDate(order.refundedAt)}</li>}
          {order.cancelledAt && <li>Cancelled · {formatDate(order.cancelledAt)}</li>}
        </ol>
      </div>
      {order.shippingAddress && <div className="mt-6 border-t border-base-300 pt-5"><h3 className="font-semibold">Delivery address</h3><p className="mt-2 text-sm leading-6">{order.shippingAddress.recipientName}<br />{order.shippingAddress.phone}<br />{order.shippingAddress.address}, {order.shippingAddress.city} {order.shippingAddress.postalCode}</p></div>}
      <div className="mt-6 flex flex-wrap gap-2 border-t border-base-300 pt-5">
        {isBuyerViewer && order.status === "shipped" && order.paymentStatus === "paid" && (
          <button type="button" className="btn btn-primary btn-sm" onClick={markDelivered} disabled={working}>Mark as delivered</button>
        )}
        {isBuyerViewer && order.status === "delivered" && order.paymentStatus === "paid" && !order.reviewed && (
          <Link href="/dashboard/user/reviews" className="btn btn-outline btn-sm">View reviews</Link>
        )}
        {order.paymentStatus === "paid" && (
          <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>Download receipt</button>
        )}
      </div>
      {isBuyerViewer && order.status === "delivered" && order.paymentStatus === "paid" && !order.reviewed && (
        <form onSubmit={submitReview} className="mt-6 rounded-2xl border border-base-300 bg-base-200/40 p-5">
          <h3 className="font-heading text-lg font-semibold">Leave a review</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-[140px_1fr_auto]">
            <select value={rating} onChange={(event) => setRating(event.target.value)} className="select select-bordered" aria-label="Rating">
              {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} / 5</option>)}
            </select>
            <input value={comment} onChange={(event) => setComment(event.target.value)} minLength={5} maxLength={1000} required className="input input-bordered" placeholder="How was this purchase?" />
            <button type="submit" className="btn btn-primary" disabled={reviewing}>{reviewing ? "Submitting…" : "Submit review"}</button>
          </div>
        </form>
      )}
      {isBuyerViewer && order.status === "delivered" && order.paymentStatus === "paid" && order.reviewed && (
        <p className="mt-6 rounded-2xl border border-success/30 bg-success/10 p-4 text-sm font-semibold text-success">Review submitted</p>
      )}
      <Link href={backHref} className="btn btn-outline btn-sm mt-6">Back to orders</Link>
    </article>
  );
}
