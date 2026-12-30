"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "@/lib/api";
import { formatBDT } from "@/lib/format";

export default function PaymentVerification({ sessionId }) {
  const [status, setStatus] = useState(sessionId ? "loading" : "error");
  const [message, setMessage] = useState(sessionId ? "" : "Stripe did not return a checkout session ID.");
  const [order, setOrder] = useState(null);
  const started = useRef(false);

  const verify = useCallback(async () => {
    if (!sessionId) return;
    setStatus("loading");
    setMessage("");
    try {
      const data = await apiRequest("/api/payments/verify", {
        method: "POST",
        body: { sessionId },
      });
      setOrder(data.order);
      setStatus(data.payment?.status === "refunded" ? "refunded" : "success");
      setMessage(data.message || "Payment verified.");
    } catch (error) {
      if (error.data?.order?.paymentStatus === "refunded") {
        setOrder(error.data.order);
        setStatus("refunded");
      } else {
        setStatus("error");
      }
      setMessage(error?.message || "Payment verification failed. Your sign-in session has not been changed.");
    }
  }, [sessionId]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    verify();
  }, [verify]);

  return (
    <section className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      {status === "loading" ? (
        <span className="loading loading-spinner loading-lg text-primary" aria-label="Verifying payment" />
      ) : (
        <p className={`text-xs font-bold uppercase tracking-[0.18em] ${status === "success" ? "text-success" : status === "refunded" ? "text-warning" : "text-error"}`}>
          {status === "success" ? "Payment confirmed" : status === "refunded" ? "Refund initiated" : "Verification needed"}
        </p>
      )}
      <h1 className="mt-4 font-heading text-3xl font-semibold">
        {status === "success" ? "Your order is confirmed." : status === "refunded" ? "The listing was no longer available." : "We’re checking your payment."}
      </h1>
      {message && <p className="mt-3 max-w-lg text-sm leading-6 text-base-content/65">{message}</p>}
      {order && (
        <div className="mt-5 rounded-2xl border border-base-300 bg-base-100 p-4 text-left">
          <p className="font-semibold">{order.listingTitle}</p>
          <p className="mt-1 text-sm text-base-content/60">{formatBDT(order.priceBdt)} · Order {order._id}</p>
        </div>
      )}
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        {status === "error" && sessionId && (
          <button type="button" className="btn btn-outline rounded-full" onClick={verify}>Retry verification</button>
        )}
        {status !== "loading" && <Link href="/dashboard/user/orders" className="btn btn-primary rounded-full px-6">View my orders</Link>}
      </div>
      {status === "error" && <p className="mt-5 max-w-lg text-xs leading-5 text-base-content/55">If your card was charged, retry verification or contact support. Do not start a second payment for this order.</p>}
    </section>
  );
}
