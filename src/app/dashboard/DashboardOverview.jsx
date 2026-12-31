"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import StatCard from "@/app/dashboard/components/StatCard";

function MonthlyChart({ title, rows, series }) {
  const max = Math.max(1, ...rows.flatMap((row) => series.map((item) => Number(row[item.key]) || 0)));
  return (
    <section className="rounded-2xl border border-base-300 bg-base-100 p-5">
      <h2 className="font-heading text-lg font-semibold">{title}</h2>
      <div className="mt-5 grid h-44 grid-cols-6 items-end gap-3" role="img" aria-label={title}>
        {rows.map((row) => (
          <div key={row.month} className="flex h-full flex-col items-center justify-end gap-2">
            <div className="flex h-full w-full items-end justify-center gap-1">
              {series.map((item) => {
                const value = Number(row[item.key]) || 0;
                return (
                  <span
                    key={item.key}
                    title={`${item.label}: ${item.amount ? formatBDT(value) : value}`}
                    className={`min-h-1 w-3 rounded-t ${item.color}`}
                    style={{ height: `${Math.max(3, (value / max) * 100)}%` }}
                  />
                );
              })}
            </div>
            <span className="text-[10px] text-base-content/55">{row.month.slice(5)}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-4">
        {series.map((item) => (
          <span key={item.key} className="flex items-center gap-2 text-xs text-base-content/65">
            <i className={`h-2.5 w-2.5 rounded-sm ${item.color}`} />
            {item.label}
          </span>
        ))}
      </div>
    </section>
  );
}

function Metric({ label, value, helper }) {
  return <StatCard label={label} value={value} helper={helper} />;
}

export default function DashboardOverview({ role }) {
  const [dashboard, setDashboard] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest(`/api/dashboard/${role}`)
      .then((data) => {
        if (active) setDashboard(data.dashboard);
      })
      .catch((error) => {
        if (active) toast.error(error?.message || "Could not load dashboard statistics.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    if (role === "user" || role === "seller") {
      apiRequest(role === "seller" ? "/api/payments/seller" : "/api/payments/mine")
        .then((data) => { if (active) setPayments(data.payments || []); })
        .catch(() => {});
    }
    return () => { active = false; };
  }, [role]);

  if (loading) {
    return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">{[1, 2, 3, 4].map((item) => <div key={item} className="skeleton h-32 rounded-2xl" />)}</div>;
  }
  if (!dashboard) {
    return <p className="rounded-2xl border border-error/30 bg-error/5 p-5 text-sm">Dashboard statistics could not be loaded. Refresh to try again.</p>;
  }

  if (role === "admin") {
    const { totals, monthlyRevenue, monthlyOrders, monthlyListings, sellerApplications, listingStatuses } = dashboard;
    const listingCount = (status) => listingStatuses?.find((item) => item.status === status)?.count || 0;
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Users" value={totals.users} helper={`${totals.buyers} buyers · ${totals.sellers} sellers`} />
          <Metric label="Pending sellers" value={totals.pendingSellers || 0} />
          <Metric label="Approved sellers" value={totals.approvedSellers || 0} />
          <Metric label="Banned accounts" value={totals.bannedUsers} />
          <Metric label="Listings" value={totals.listings} />
          <Metric label="Orders" value={totals.orders} />
          <Metric label="Paid revenue" value={formatBDT(totals.revenueBdt)} helper={`${totals.paidTransactions} paid transactions`} />
          <Metric label="Pending seller applications" value={sellerApplications.counts.pending || 0} />
          <Metric label="Listing status" value={`${listingCount("active")} active`} helper={`${listingCount("pending")} pending · ${listingCount("sold")} sold`} />
        </div>
        <div className="grid gap-5 xl:grid-cols-2">
          <MonthlyChart title="Monthly revenue" rows={monthlyRevenue} series={[{ key: "amountBdt", label: "Revenue (BDT)", amount: true, color: "bg-primary" }]} />
          <MonthlyChart title="Monthly orders and listings" rows={monthlyOrders.map((row, i) => ({ ...row, listings: monthlyListings[i]?.count || 0 }))} series={[{ key: "count", label: "Orders", color: "bg-primary" }, { key: "listings", label: "Listings", color: "bg-accent" }]} />
          <MonthlyChart title="Seller application decisions" rows={sellerApplications.trends} series={[{ key: "approved", label: "Approved", color: "bg-success" }, { key: "rejected", label: "Rejected", color: "bg-error" }]} />
        </div>
        <section className="rounded-2xl border border-base-300 bg-base-100 p-5">
          <h2 className="font-heading text-lg font-semibold">Popular categories</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {dashboard.popularCategories.map((category) => <span key={category._id || category.name} className="badge badge-outline px-3 py-3">{category.name} · {category.listings}</span>)}
            {dashboard.popularCategories.length === 0 && <p className="text-sm text-base-content/55">No category activity yet.</p>}
          </div>
        </section>
      </div>
    );
  }

  if (role === "seller") {
    const { totals, monthlySales, recentOrders } = dashboard;
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Listings" value={totals.listings} helper={`${totals.activeListings} active · ${totals.pendingListings} pending · ${totals.soldListings} sold`} />
          <Metric label="Sold listings" value={totals.soldListings} />
          <Metric label="Orders" value={totals.orders} />
          <Metric label="Sales revenue" value={formatBDT(totals.revenueBdt)} helper={`${totals.paidOrders} paid orders`} />
          <Metric label="Pending shipments" value={totals.pendingShipments} />
        </div>
        <MonthlyChart title="Monthly sales" rows={monthlySales} series={[{ key: "amountBdt", label: "Sales (BDT)", amount: true, color: "bg-primary" }]} />
        <section className="rounded-2xl border border-base-300 bg-base-100 p-5">
          <h2 className="font-heading text-lg font-semibold">Recent orders</h2>
          <div className="mt-3 divide-y divide-base-300">
            {recentOrders.map((order) => <div key={order._id} className="flex justify-between gap-4 py-3 text-sm"><span className="truncate">{order.listingTitle || "Order"}</span><span className="shrink-0 font-semibold">{formatBDT(order.priceBdt)}</span></div>)}
            {recentOrders.length === 0 && <p className="py-3 text-sm text-base-content/55">No orders yet.</p>}
          </div>
        </section>
        <section className="rounded-2xl border border-base-300 bg-base-100 p-5">
          <h2 className="font-heading text-lg font-semibold">Payment history</h2>
          <div className="mt-3 divide-y divide-base-300">
            {payments.map((payment) => (
              <div key={payment._id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                <span><span className="font-mono text-xs">{payment.transactionId}</span><br /><span className="capitalize text-base-content/55">{payment.method} · {payment.status}</span></span>
                <span className="text-right"><span className="font-semibold">{formatBDT(payment.amountBdt)}</span><br /><span className="text-xs text-base-content/55">{formatDate(payment.createdAt)}</span></span>
              </div>
            ))}
            {payments.length === 0 && <p className="py-3 text-sm text-base-content/55">No payment records yet.</p>}
          </div>
        </section>
      </div>
    );
  }

  const { totals, monthlyPurchases, recentOrders, recentReviews } = dashboard;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Metric label="Orders" value={totals.orders} helper={`${totals.paidOrders} paid`} />
        <Metric label="Amount spent" value={formatBDT(totals.spentBdt)} />
        <Metric label="Wishlist items" value={totals.wishlistCount} />
      </div>
      <MonthlyChart title="Monthly purchases" rows={monthlyPurchases} series={[{ key: "amountBdt", label: "Purchases (BDT)", amount: true, color: "bg-primary" }]} />
      <section className="rounded-2xl border border-base-300 bg-base-100 p-5">
        <h2 className="font-heading text-lg font-semibold">Recent orders</h2>
        <div className="mt-3 divide-y divide-base-300">
          {recentOrders.map((order) => <div key={order._id} className="flex justify-between gap-4 py-3 text-sm"><span className="truncate">{order.listingTitle || "Order"} · <span className="capitalize text-base-content/55">{order.status}</span></span><span className="shrink-0 font-semibold">{formatBDT(order.priceBdt)}</span></div>)}
          {recentOrders.length === 0 && <p className="py-3 text-sm text-base-content/55">No orders yet.</p>}
        </div>
      </section>
      <section className="rounded-2xl border border-base-300 bg-base-100 p-5">
        <h2 className="font-heading text-lg font-semibold">Payment history</h2>
        <div className="mt-3 divide-y divide-base-300">
          {payments.map((payment) => (
            <div key={payment._id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
              <span><span className="font-mono text-xs">{payment.transactionId}</span><br /><span className="capitalize text-base-content/55">{payment.method} · {payment.status}</span></span>
              <span className="text-right"><span className="font-semibold">{formatBDT(payment.amountBdt)}</span><br /><span className="text-xs text-base-content/55">{formatDate(payment.createdAt)}</span></span>
            </div>
          ))}
          {payments.length === 0 && <p className="py-3 text-sm text-base-content/55">No payment records yet.</p>}
        </div>
      </section>
      <section className="rounded-2xl border border-base-300 bg-base-100 p-5">
        <h2 className="font-heading text-lg font-semibold">Recent reviews</h2>
        <div className="mt-3 divide-y divide-base-300">
          {recentReviews?.map((review) => (
            <div key={review._id} className="py-3 text-sm">
              <span className="font-semibold">{review.rating}/5</span>
              <span className="ml-2 text-base-content/70">{review.comment || "Reviewed an order"}</span>
            </div>
          ))}
          {(!recentReviews || recentReviews.length === 0) && <p className="py-3 text-sm text-base-content/55">No reviews yet.</p>}
        </div>
      </section>
    </div>
  );
}
