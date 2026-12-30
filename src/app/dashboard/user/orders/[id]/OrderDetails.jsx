"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";

export default function OrderDetails({ id }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    apiRequest(`/api/orders/${encodeURIComponent(id)}`)
      .then((data) => setOrder(data.order))
      .catch((error) => toast.error(error?.message || "Could not load this order."))
      .finally(() => setLoading(false));
  }, [id]);
  if (loading) return <div className="skeleton h-56 rounded-2xl" aria-busy="true" />;
  if (!order) return <p className="rounded-2xl border border-base-300 p-6">Order could not be found.</p>;
  return (
    <article className="max-w-3xl rounded-2xl border border-base-300 bg-base-100 p-6">
      <div className="flex flex-col gap-5 sm:flex-row">
        {order.listingImage && <img src={order.listingImage} alt="" className="h-36 w-full rounded-xl object-cover sm:w-44" />}
        <div><h2 className="font-heading text-2xl font-semibold">{order.listingTitle}</h2><p className="mt-2 font-semibold text-primary">{formatBDT(order.priceBdt)}</p><p className="mt-2 text-xs text-base-content/55">Placed {formatDate(order.createdAt)}</p><div className="mt-3 flex gap-2"><span className="badge badge-outline capitalize">{order.status}</span><span className="badge badge-outline capitalize">Payment {order.paymentStatus}</span></div></div>
      </div>
      {order.shippingAddress && <div className="mt-6 border-t border-base-300 pt-5"><h3 className="font-semibold">Delivery address</h3><p className="mt-2 text-sm leading-6">{order.shippingAddress.recipientName}<br />{order.shippingAddress.phone}<br />{order.shippingAddress.address}, {order.shippingAddress.city} {order.shippingAddress.postalCode}</p></div>}
      <Link href="/dashboard/user/orders" className="btn btn-outline btn-sm mt-6">Back to orders</Link>
    </article>
  );
}
