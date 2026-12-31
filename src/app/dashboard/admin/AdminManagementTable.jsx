"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { useDebouncedValue } from "@/lib/useDebouncedValue";
import ConfirmModal from "@/app/dashboard/components/ConfirmModal";

const configs = {
  users: {
    endpoint: "/api/users/admin",
    noun: "users",
    empty: "No users match these filters.",
  },
  sellers: {
    endpoint: "/api/users/admin",
    noun: "sellers",
    empty: "No sellers match these filters.",
  },
  transactions: {
    endpoint: "/api/payments/admin/transactions",
    noun: "transactions",
    empty: "No transactions match these filters.",
  },
  reviews: {
    endpoint: "/api/reviews/admin",
    noun: "reviews",
    empty: "No reviews match these filters.",
  },
};

function actionDetails(type, row, action) {
  const person = row.name || row.email || "this account";
  if (type === "users" || type === "sellers") {
    if (action === "ban") return { title: "Ban user?", message: `Prevent ${person} from using protected account features?`, confirmLabel: "Ban user" };
    if (action === "unban") return { title: "Unban user?", message: `Restore account access for ${person}?`, confirmLabel: "Unban user", variant: "success" };
    if (action === "promote-seller") return { title: "Promote to seller?", message: `Approve ${person} as a seller?`, confirmLabel: "Promote", variant: "primary" };
    return { title: "Suspend seller?", message: `Remove seller access for ${person}?`, confirmLabel: "Suspend seller" };
  }
  if (action === "refund") return { title: "Refund transaction?", message: `Issue a refund of ${formatBDT(row.amountBdt)} for ${row.listingTitle || "this order"}?`, confirmLabel: "Refund", variant: "primary" };
  return { title: "Remove review?", message: "This review will no longer appear publicly. This action cannot be undone.", confirmLabel: "Remove review" };
}

export default function AdminManagementTable({ type }) {
  const config = configs[type];
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState(null);
  const [working, setWorking] = useState(false);
  const [details, setDetails] = useState(null);

  const loadRows = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "8", search: debouncedSearch });
      if (type === "users") {
        params.set("role", filter);
      } else if (type === "sellers") {
        params.set("role", "seller");
        if (filter !== "all") params.set("sellerStatus", filter);
      } else {
        params.set(type === "transactions" ? "status" : "rating", filter);
      }
      const data = await apiRequest(`${config.endpoint}?${params}`);
      setRows(data[type] || data.users || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 0);
    } catch (error) {
      toast.error(error?.message || `Could not load ${config.noun}.`);
    } finally {
      setLoading(false);
    }
  }, [config.endpoint, config.noun, debouncedSearch, filter, page, type]);

  useEffect(() => { setPage(1); }, [debouncedSearch, filter]);
  useEffect(() => { loadRows(); }, [loadRows]);

  const confirmAction = async () => {
    if (!dialog) return;
    setWorking(true);
    try {
      if (type === "users" || type === "sellers") {
        const userPath = `/api/users/admin/${encodeURIComponent(dialog.row._id)}`;
        if (dialog.action === "ban" || dialog.action === "unban") {
          await apiRequest(`${userPath}/restriction`, { method: "PATCH", body: { banned: dialog.action === "ban" } });
        } else {
          const suffix = dialog.action === "promote-seller" ? "promote-seller" : "suspend-seller";
          await apiRequest(`${userPath}/${suffix}`, { method: "POST" });
        }
      } else if (dialog.action === "refund") {
        await apiRequest(`/api/payments/admin/${encodeURIComponent(dialog.row.orderId)}/refund`, { method: "POST" });
      } else {
        await apiRequest(`/api/reviews/admin/${encodeURIComponent(dialog.row._id)}`, { method: "DELETE" });
      }
      toast.success(type === "reviews" ? "Review removed." : dialog.action === "refund" ? "Transaction refunded." : "User updated.");
      setDialog(null);
      await loadRows();
    } catch (error) {
      toast.error(error?.message || "Could not complete this action.");
    } finally {
      setWorking(false);
    }
  };

  const chooseAction = (row, action) => setDialog({ row, action, ...actionDetails(type, row, action) });
  const viewDetails = async (row) => {
    try {
      if (row.role === "seller") {
        const [listings, sales] = await Promise.all([
          apiRequest(`/api/listings/admin?search=${encodeURIComponent(row.email)}&limit=50`),
          apiRequest(`/api/orders/admin?search=${encodeURIComponent(row.email)}&limit=50`),
        ]);
        setDetails({ title: row.name || row.email, listings: listings.listings || [], sales: sales.orders || [] });
      } else {
        const orders = await apiRequest(`/api/orders/admin?search=${encodeURIComponent(row.email)}&limit=50`);
        setDetails({ title: row.name || row.email, orders: orders.orders || [] });
      }
    } catch (error) {
      toast.error(error?.message || "Could not load account details.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={`Search ${config.noun}...`}
          className="input input-bordered w-full sm:max-w-sm"
          aria-label={`Search ${config.noun}`}
        />
        <select value={filter} onChange={(event) => setFilter(event.target.value)} className="select select-bordered w-full sm:w-56" aria-label="Filter results">
          {type === "users" && <><option value="all">All roles</option><option value="user">Buyers</option><option value="seller">Sellers</option><option value="admin">Admins</option></>}
          {type === "sellers" && <><option value="all">All seller statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></>}
          {type === "transactions" && <><option value="all">All statuses</option><option value="paid">Paid</option><option value="refunded">Refunded</option><option value="failed">Failed</option><option value="pending">Pending</option></>}
          {type === "reviews" && <><option value="all">All ratings</option>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}</>}
        </select>
        <span className="self-center text-sm text-base-content/55">{total} {config.noun}</span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100">
        {loading ? <div className="space-y-3 p-5" aria-busy="true">{[1, 2, 3].map((item) => <div key={item} className="skeleton h-12 rounded-lg" />)}</div> : (
          <table className="table table-zebra">
            <thead>
              <tr>
                {(type === "users" || type === "sellers") && <><th>User</th><th>Role / status</th><th>Joined</th><th>Actions</th></>}
                {type === "transactions" && <><th>Listing / order</th><th>Buyer / seller</th><th>Amount</th><th>Status</th><th>Actions</th></>}
                {type === "reviews" && <><th>Listing</th><th>Buyer</th><th>Rating / review</th><th>Date</th><th>Actions</th></>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row._id}>
                  {(type === "users" || type === "sellers") && <>
                    <td><div className="font-semibold">{row.name || "Unnamed user"}</div><div className="text-xs text-base-content/55">{row.email}</div></td>
                    <td><span className="badge badge-outline capitalize">{row.role}</span>{row.sellerStatus && <div className="mt-1 text-xs capitalize text-base-content/55">{row.sellerStatus}</div>}{row.isBanned && <div className="mt-1 text-xs font-semibold text-error">Banned</div>}</td>
                    <td className="text-xs">{formatDate(row.createdAt)}</td>
                    <td><div className="flex flex-wrap gap-2">
                      <button className="btn btn-outline btn-xs" onClick={() => viewDetails(row)}>View details</button>
                      {row.role !== "admin" && <button className="btn btn-ghost btn-xs" onClick={() => chooseAction(row, row.isBanned ? "unban" : "ban")}>{row.isBanned ? "Unban" : "Ban"}</button>}
                      {row.role === "user" && !row.isBanned && <button className="btn btn-primary btn-xs" onClick={() => chooseAction(row, "promote-seller")}>Promote seller</button>}
                      {row.role === "seller" && row.sellerStatus === "approved" && <button className="btn btn-outline btn-error btn-xs" onClick={() => chooseAction(row, "suspend-seller")}>Suspend</button>}
                    </div></td>
                  </>}
                  {type === "transactions" && <>
                    <td><div className="font-semibold">{row.listingTitle || "Marketplace order"}</div><div className="font-mono text-xs text-base-content/55">{row.transactionId || row.orderId}</div></td>
                    <td><div className="text-xs">{row.buyerEmail || "—"}</div><div className="text-xs text-base-content/55">{row.sellerEmail || "—"}</div></td>
                    <td>{formatBDT(row.amountBdt)}</td>
                    <td><span className="badge badge-outline capitalize">{row.status}</span></td>
                    <td>{row.status === "paid" && <button className="btn btn-outline btn-error btn-xs" onClick={() => chooseAction(row, "refund")}>Refund</button>}</td>
                  </>}
                  {type === "reviews" && <>
                    <td><div className="font-semibold">{row.listingTitle || "Listing removed"}</div><div className="text-xs text-base-content/50">Order {row.orderId}</div></td>
                    <td>{row.buyerName}</td>
                    <td><div className="font-semibold">{row.rating} / 5</div><p className="max-w-md whitespace-pre-wrap text-xs text-base-content/65">{row.comment}</p></td>
                    <td className="text-xs">{formatDate(row.createdAt)}</td>
                    <td><button className="btn btn-outline btn-error btn-xs" onClick={() => chooseAction(row, "remove")}>Remove</button></td>
                  </>}
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={5} className="py-12 text-center text-sm text-base-content/55">{config.empty}</td></tr>}
            </tbody>
          </table>
        )}
      </div>
      {totalPages > 1 && <div className="flex items-center justify-between">
        <button className="btn btn-outline btn-sm" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)}>Previous</button>
        <span className="text-sm text-base-content/60">Page {page} of {totalPages}</span>
        <button className="btn btn-outline btn-sm" disabled={page >= totalPages || loading} onClick={() => setPage((value) => value + 1)}>Next</button>
      </div>}
      {details && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
          <div className="max-h-[80vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-base-100 p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4"><h2 className="font-heading text-xl font-semibold">{details.title}</h2><button type="button" className="btn btn-ghost btn-sm" onClick={() => setDetails(null)}>Close</button></div>
            {details.orders && <div className="mt-5 space-y-2">{details.orders.length ? details.orders.map((order) => <p key={order._id} className="rounded-xl border border-base-300 p-3 text-sm">Order {order._id} · {order.listingTitle} · {formatBDT(order.priceBdt)} · {order.status}</p>) : <p className="text-sm text-base-content/55">No orders found.</p>}</div>}
            {details.listings && <div className="mt-5"><h3 className="font-semibold">Listings</h3><div className="mt-2 space-y-2">{details.listings.length ? details.listings.map((listing) => <p key={listing._id} className="rounded-xl border border-base-300 p-3 text-sm">{listing.title} · {listing.status} · {formatBDT(listing.price)}</p>) : <p className="text-sm text-base-content/55">No listings found.</p>}</div><h3 className="mt-5 font-semibold">Sales</h3><div className="mt-2 space-y-2">{details.sales?.length ? details.sales.map((order) => <p key={order._id} className="rounded-xl border border-base-300 p-3 text-sm">Order {order._id} · {formatBDT(order.priceBdt)} · {order.status}</p>) : <p className="text-sm text-base-content/55">No sales found.</p>}</div></div>}
          </div>
        </div>
      )}
      <ConfirmModal
        open={Boolean(dialog)}
        title={dialog?.title}
        message={dialog?.message}
        confirmLabel={dialog?.confirmLabel}
        variant={dialog?.variant}
        loading={working}
        onConfirm={confirmAction}
        onCancel={() => !working && setDialog(null)}
      />
    </div>
  );
}
