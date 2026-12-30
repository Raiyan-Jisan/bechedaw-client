"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { formatBDT } from "@/lib/format";

export default function PaymentCancelClient({ orderId }) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(Boolean(orderId));
  const [retrying, setRetrying] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!orderId) {
      setError("The order ID is missing from this return link.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest(`/api/orders/${encodeURIComponent(orderId)}`);
      setOrder(data.order);
    } catch (loadError) {
      setError(loadError?.message || "Could not load this order.");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const retryPayment = async () => {
    setRetrying(true);
    setError("");
    try {
      const checkout = await apiRequest("/api/payments/create-checkout-session", {
        method: "POST",
        body: { orderId },
      });
      if (!checkout?.url) throw new Error("Stripe did not return a checkout URL.");
      window.location.assign(checkout.url);
    } catch (retryError) {
      const sessionId = retryError.data?.sessionId;
      if (sessionId) {
        try {
          await apiRequest("/api/payments/verify", { method: "POST", body: { sessionId } });
          window.location.assign("/dashboard/user/orders");
          return;
        } catch (verifyError) {
          if (verifyError.data?.order) setOrder(verifyError.data.order);
          setError(verifyError?.message || retryError.message);
        }
      } else {
        setError(retryError?.message || "Could not restart checkout.");
      }
    } finally {
      setRetrying(false);
    }
  };

  return (
    <section className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-warning">Checkout not completed</p>
      <h1 className="mt-3 font-heading text-3xl font-semibold">Your order is still here.</h1>
      <p className="mt-3 max-w-lg text-sm leading-6 text-base-content/65">No payment was confirmed. You can resume checkout when you’re ready; your account session stays active.</p>
      {loading ? (
        <div className="skeleton mt-6 h-24 w-full max-w-md rounded-2xl" aria-busy="true" />
      ) : order && (
        <div className="mt-6 w-full max-w-md rounded-2xl border border-base-300 bg-base-100 p-5 text-left">
          <p className="font-semibold">{order.listingTitle}</p>
          <p className="mt-1 text-sm text-base-content/60">{formatBDT(order.priceBdt)} · {order.status}</p>
        </div>
      )}
      {error && <p role="alert" className="mt-5 text-sm text-error">{error}</p>}
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        {order?.status === "pending" && order.paymentStatus === "pending" && (
          <button type="button" className="btn btn-primary rounded-full px-6" onClick={retryPayment} disabled={retrying || loading}>
            {retrying ? <><span className="loading loading-spinner loading-sm" />Preparing checkout...</> : "Retry payment"}
          </button>
        )}
        <Link href="/dashboard/user/orders" className="btn btn-outline rounded-full">My orders</Link>
      </div>
    </section>
  );
}
