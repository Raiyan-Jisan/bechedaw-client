"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";

export default function CheckoutForm({ listingId, buyer }) {
  const [shippingAddress, setShippingAddress] = useState({
    recipientName: buyer.name || "",
    phone: buyer.phone || "",
    address: buyer.address || "",
    city: "",
    postalCode: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const updateAddress = (event) => {
    const { name, value } = event.target;
    setShippingAddress((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const { order } = await apiRequest("/api/orders", {
        method: "POST",
        body: { listingId, shippingAddress },
      });
      if (!order?._id) throw new Error("Order creation did not return an order ID.");
      const checkout = await apiRequest("/api/payments/create-checkout-session", {
        method: "POST",
        body: { orderId: order._id },
      });
      if (checkout?.verified) {
        toast.success(checkout.message || "Payment verified.");
        window.location.assign(`/payment/success?session_id=${encodeURIComponent(checkout.payment?.transactionId || "")}`);
        return;
      }
      if (!checkout?.url) throw new Error("Stripe did not return a checkout URL.");
      window.location.assign(checkout.url);
    } catch (error) {
      toast.error(error?.message || "Could not start checkout. Your account session is still active; you can retry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <label className="form-control">
        <span className="label-text mb-1.5 text-sm font-semibold">Recipient name</span>
        <input name="recipientName" value={shippingAddress.recipientName} onChange={updateAddress} minLength={2} maxLength={80} required className="input input-bordered w-full" />
      </label>
      <label className="form-control">
        <span className="label-text mb-1.5 text-sm font-semibold">Phone</span>
        <input name="phone" type="tel" value={shippingAddress.phone} onChange={updateAddress} minLength={6} maxLength={30} required className="input input-bordered w-full" />
      </label>
      <label className="form-control">
        <span className="label-text mb-1.5 text-sm font-semibold">Street address</span>
        <textarea name="address" value={shippingAddress.address} onChange={updateAddress} minLength={5} maxLength={300} required rows={3} className="textarea textarea-bordered w-full" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="form-control">
          <span className="label-text mb-1.5 text-sm font-semibold">City</span>
          <input name="city" value={shippingAddress.city} onChange={updateAddress} minLength={2} maxLength={80} required className="input input-bordered w-full" />
        </label>
        <label className="form-control">
          <span className="label-text mb-1.5 text-sm font-semibold">Postal code</span>
          <input name="postalCode" value={shippingAddress.postalCode} onChange={updateAddress} minLength={2} maxLength={20} required className="input input-bordered w-full" />
        </label>
      </div>
      <button type="submit" className="btn btn-primary w-full rounded-full" disabled={submitting}>
        {submitting ? <><span className="loading loading-spinner loading-sm" />Preparing secure checkout...</> : "Continue to secure checkout"}
      </button>
      <p className="text-center text-xs leading-5 text-base-content/55">Your order price is calculated from the listing. Checkout is securely handled by Stripe.</p>
    </form>
  );
}
