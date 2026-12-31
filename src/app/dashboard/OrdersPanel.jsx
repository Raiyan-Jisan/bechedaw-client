"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { formatBDT, formatDate } from "@/lib/format";
import { apiRequest } from "@/lib/api";
import { useDebouncedValue } from "@/lib/useDebouncedValue";
import Link from "next/link";

function ReviewForm({ order, onSubmitted }) {
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/api/reviews", {
        method: "POST",
        body: { orderId: order._id, rating: Number(rating), comment },
      });
      toast.success("Thanks for sharing your review.");
      onSubmitted();
    } catch (error) {
      toast.error(error?.message || "Could not submit your review.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-4 rounded-2xl bg-base-200/60 p-4">
      <h3 className="font-semibold">Review this find</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-[140px_1fr_auto]">
        <select value={rating} onChange={(event) => setRating(event.target.value)} className="select select-bordered select-sm w-full" aria-label="Rating">
          {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} / 5</option>)}
        </select>
        <input value={comment} onChange={(event) => setComment(event.target.value)} minLength={5} maxLength={1000} required className="input input-bordered input-sm w-full" placeholder="How was your experience?" />
        <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? "Sending..." : "Submit review"}</button>
      </div>
    </form>
  );
}

export default function OrdersPanel({ kind }) {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState("");
  const [adminSearch, setAdminSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const debouncedSearch = useDebouncedValue(adminSearch);
  const isBuyerView = kind === "buyer" || kind === "purchases";
  const isSellerView = kind === "seller";
  const endpoint = isBuyerView ? "/api/orders/mine" : isSellerView ? "/api/orders/seller" : "/api/orders/admin";

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "8" });
      if (kind === "admin") {
        params.set("search", debouncedSearch);
        params.set("status", status);
        params.set("paymentStatus", paymentStatus);
        if (dateFrom) params.set("dateFrom", dateFrom);
        if (dateTo) params.set("dateTo", dateTo);
      }
      const data = await apiRequest(`${endpoint}?${params}`);
      setOrders(data.orders || []);
      setTotalPages(data.totalPages || 0);
    } catch (error) {
      toast.error(error?.message || "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo, debouncedSearch, endpoint, kind, page, paymentStatus, status]);

  useEffect(() => { setPage(1); }, [debouncedSearch, status, paymentStatus]);
  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const act = async (order, action) => {
    const labels = { shipped: "mark this order as shipped", delivered: "mark this order as delivered", refund: "refund this order", cancel: "cancel this order" };
    if (action === "cancel" && !window.confirm("Cancel this unpaid order? Any open Stripe session will be expired.")) return;
    if (action === "refund" && !window.confirm(`Refund ${order.listingTitle} for ${formatBDT(order.priceBdt)}?`)) return;
    setWorkingId(order._id);
    try {
      if (action === "retry") {
        const checkout = await apiRequest("/api/payments/create-checkout-session", {
          method: "POST",
          body: { orderId: order._id },
        });
        if (checkout?.verified) {
          toast.success(checkout.message || "Payment verified.");
          await loadOrders();
          return;
        }
        if (!checkout?.url) throw new Error("Stripe did not return a checkout URL.");
        window.location.assign(checkout.url);
        return;
      }
      if (action === "refund") {
        await apiRequest(`/api/payments/admin/${encodeURIComponent(order._id)}/refund`, { method: "POST" });
      } else if (action === "cancel") {
        await apiRequest(`/api/orders/${encodeURIComponent(order._id)}/cancel`, { method: "PATCH" });
      } else {
        await apiRequest(`/api/orders/${encodeURIComponent(order._id)}/${action}`, { method: "PATCH" });
      }
      toast.success(action === "refund" ? "Order refunded." : `Order marked ${action}.`);
      await loadOrders();
    } catch (error) {
      if (action === "retry" && error.data?.sessionId) {
        try {
          const verified = await apiRequest("/api/payments/verify", {
            method: "POST",
            body: { sessionId: error.data.sessionId },
          });
          toast.success(verified.message || "Payment verified.");
          await loadOrders();
          return;
        } catch (verificationError) {
          toast.error(verificationError?.message || error?.message || "Could not verify this payment.");
          return;
        }
      }
      toast.error(error?.message || `Could not ${labels[action] || action}.`);
    } finally {
      setWorkingId("");
    }
  };

  if (loading) {
    return <div className="mt-8 space-y-3" aria-busy="true">{[1, 2, 3].map((item) => <div key={item} className="skeleton h-40 rounded-2xl" />)}</div>;
  }
  if (orders.length === 0 && kind !== "admin") {
    return <div className="mt-8 rounded-3xl border border-dashed border-base-300 bg-base-100 px-6 py-14 text-center"><h2 className="font-heading text-2xl font-semibold">No orders yet.</h2></div>;
  }

  return (
    <div className="mt-8 space-y-4">
      {kind === "admin" && (
        <div className="flex flex-col gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 sm:flex-row">
          <input value={adminSearch} onChange={(event) => setAdminSearch(event.target.value)} className="input input-bordered w-full sm:max-w-sm" placeholder="Search order ID, listing, buyer, or seller" aria-label="Search orders" />
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="select select-bordered" aria-label="Filter by order status">
            {["all", "pending", "confirmed", "shipped", "delivered", "refunded", "cancelled"].map((value) => <option key={value} value={value}>{value === "all" ? "All order statuses" : value}</option>)}
          </select>
          <select value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value)} className="select select-bordered" aria-label="Filter by payment status">
            {["all", "pending", "paid", "refunded", "failed"].map((value) => <option key={value} value={value}>{value === "all" ? "All payment statuses" : value}</option>)}
          </select>
          <input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} className="input input-bordered" aria-label="Orders from date" />
          <input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} className="input input-bordered" aria-label="Orders to date" />
        </div>
      )}
      {orders.length === 0
        ? <div className="rounded-3xl border border-dashed border-base-300 bg-base-100 px-6 py-14 text-center"><h2 className="font-heading text-2xl font-semibold">No matching orders.</h2></div>
        : orders.map((order) => (
        <article key={order._id} className="rounded-3xl border border-base-300 bg-base-100 p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row">
            <div className="h-28 w-full shrink-0 overflow-hidden rounded-2xl bg-base-200 sm:w-36">
              {order.listingImage && <img src={order.listingImage} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-heading text-xl font-semibold">{order.listingTitle}</h2>
              <p className="mt-1 font-semibold text-primary">{formatBDT(order.priceBdt)}</p>
              <p className="mt-2 text-xs text-base-content/55">Order {order._id} · {formatDate(order.createdAt)}</p>
              {isBuyerView && <Link href={`/dashboard/user/orders/${encodeURIComponent(order._id)}`} className="mt-2 inline-block text-xs font-semibold text-primary hover:underline">View order details</Link>}
              {kind === "admin" && <Link href={`/dashboard/user/orders/${encodeURIComponent(order._id)}`} className="mt-2 inline-block text-xs font-semibold text-primary hover:underline">View order details</Link>}
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="badge badge-outline capitalize">{order.status}</span>
                <span className={`badge ${order.paymentStatus === "paid" ? "badge-success" : order.paymentStatus === "refunded" ? "badge-error" : "badge-warning"} capitalize`}>Payment {order.paymentStatus}</span>
              </div>
              {isBuyerView && (
                <p className="mt-3 text-xs text-base-content/60">Seller: {order.sellerName || order.sellerEmail}</p>
              )}
              {isSellerView && (
                <p className="mt-3 text-xs text-base-content/60">Buyer: {order.buyerName} · {order.buyerEmail}</p>
              )}
              {(isBuyerView || isSellerView) && order.shippingAddress && (
                <details className="mt-3 text-xs text-base-content/60">
                  <summary className="cursor-pointer font-semibold">Shipping address</summary>
                  <p className="mt-2 leading-5">
                    {order.shippingAddress.recipientName} · {order.shippingAddress.phone}<br />
                    {order.shippingAddress.address}, {order.shippingAddress.city} {order.shippingAddress.postalCode}
                  </p>
                </details>
              )}
            </div>
            <div className="flex shrink-0 flex-wrap items-start gap-2">
              {isBuyerView && order.status === "pending" && order.paymentStatus === "pending" && (
                <button type="button" className="btn btn-primary btn-sm" onClick={() => act(order, "retry")} disabled={workingId === order._id}>Retry payment</button>
              )}
              {isBuyerView && order.status === "pending" && order.paymentStatus === "pending" && (
                <button type="button" className="btn btn-outline btn-error btn-sm" onClick={() => act(order, "cancel")} disabled={workingId === order._id}>Cancel order</button>
              )}
              {isSellerView && order.status === "confirmed" && order.paymentStatus === "paid" && (
                <button type="button" className="btn btn-primary btn-sm" onClick={() => act(order, "shipped")} disabled={workingId === order._id}>Mark shipped</button>
              )}
              {isSellerView && order.status === "shipped" && order.paymentStatus === "paid" && (
                <button type="button" className="btn btn-primary btn-sm" onClick={() => act(order, "delivered")} disabled={workingId === order._id}>Mark delivered</button>
              )}
              {isBuyerView && order.status === "shipped" && order.paymentStatus === "paid" && (
                <button type="button" className="btn btn-primary btn-sm" onClick={() => act(order, "delivered")} disabled={workingId === order._id}>Mark delivered</button>
              )}
              {kind === "admin" && order.paymentStatus === "paid" && (
                <button type="button" className="btn btn-outline btn-error btn-sm" onClick={() => act(order, "refund")} disabled={workingId === order._id}>Refund</button>
              )}
            </div>
          </div>
          {isBuyerView && order.status === "delivered" && order.paymentStatus === "paid" && (
            order.reviewed
              ? <p className="mt-4 text-sm font-semibold text-success">Review submitted</p>
              : <ReviewForm order={order} onSubmitted={loadOrders} />
          )}
        </article>
        ))}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page <= 1}>Previous</button>
          <span className="text-sm text-base-content/60">Page {page} of {totalPages}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setPage((value) => Math.min(totalPages, value + 1))} disabled={page >= totalPages}>Next</button>
        </div>
      )}
    </div>
  );
}
