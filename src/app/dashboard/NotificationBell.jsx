"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { FiBell, FiCheck } from "react-icons/fi";
import { apiRequest } from "@/lib/api";
import { formatDate } from "@/lib/format";

function notificationHref(notification, role) {
  const relatedId = notification.relatedId.split(":")[0];
  if (role === "admin" && ["new_order", "order_status_changed", "payment_success"].includes(notification.type)) {
    return "/dashboard/admin/orders";
  }
  if (notification.type === "listing_reviewed") return "/dashboard/seller/listings";
  if (notification.type === "new_order") return role === "seller" ? "/dashboard/seller/purchases" : "/dashboard";
  if (notification.type === "order_status_changed" || notification.type === "payment_success") {
    if (role === "admin") return "/dashboard/admin/orders";
    if (role === "seller") return "/dashboard/seller/purchases";
    return relatedId ? `/dashboard/user/orders/${encodeURIComponent(relatedId)}` : "/dashboard/user/orders";
  }
  if (notification.type === "seller_application_reviewed") return role === "seller" ? "/dashboard/seller" : "/dashboard/user/become-seller";
  return "/dashboard";
}

export default function NotificationBell({ role }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest("/api/notifications/mine?page=1&limit=8");
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      toast.error(error?.message || "Could not load notifications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    const timer = window.setInterval(loadNotifications, 60_000);
    return () => window.clearInterval(timer);
  }, [loadNotifications]);

  const markRead = async (notification) => {
    if (notification.readAt) return;
    try {
      await apiRequest(`/api/notifications/${encodeURIComponent(notification._id)}/read`, { method: "PATCH" });
      setNotifications((current) => current.map((item) => item._id === notification._id ? { ...item, readAt: new Date().toISOString() } : item));
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (error) {
      toast.error(error?.message || "Could not mark notification as read.");
    }
  };

  const markAllRead = async () => {
    try {
      await apiRequest("/api/notifications/read-all", { method: "PATCH" });
      const now = new Date().toISOString();
      setNotifications((current) => current.map((item) => ({ ...item, readAt: item.readAt || now })));
      setUnreadCount(0);
    } catch (error) {
      toast.error(error?.message || "Could not update notifications.");
    }
  };

  return (
    <div className="dropdown dropdown-end relative">
      <button type="button" className="btn btn-ghost btn-circle relative" aria-label={`${unreadCount} unread notifications`} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <FiBell className="h-5 w-5" aria-hidden="true" />
        {unreadCount > 0 && <span className="badge badge-error badge-xs absolute right-0 top-0 min-w-4 text-[10px] text-white">{unreadCount > 9 ? "9+" : unreadCount}</span>}
      </button>
      {open && (
        <section className="absolute right-0 z-50 mt-2 w-[min(90vw,360px)] overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-xl" aria-label="Notifications">
          <div className="flex items-center justify-between border-b border-base-300 px-4 py-3"><h2 className="font-heading font-semibold">Notifications</h2><button type="button" className="btn btn-ghost btn-xs gap-1" onClick={markAllRead} disabled={!unreadCount}><FiCheck />Mark all read</button></div>
          <div className="max-h-96 overflow-y-auto">
            {loading && notifications.length === 0 ? <div className="space-y-3 p-4"><div className="skeleton h-12" /><div className="skeleton h-12" /></div> : notifications.length ? notifications.map((notification) => (
              <Link key={notification._id} href={notificationHref(notification, role)} onClick={() => { markRead(notification); setOpen(false); }} className={`block border-b border-base-200 px-4 py-3 transition hover:bg-base-200 ${notification.readAt ? "opacity-70" : "bg-primary/5"}`}>
                <p className="text-sm font-semibold">{notification.title}</p><p className="mt-1 text-xs leading-5 text-base-content/65">{notification.message}</p><time className="mt-1 block text-[11px] text-base-content/45">{formatDate(notification.createdAt)}</time>
              </Link>
            )) : <p className="p-6 text-center text-sm text-base-content/55">You’re all caught up.</p>}
          </div>
          <Link href="/dashboard" onClick={() => setOpen(false)} className="block p-3 text-center text-xs font-semibold text-primary hover:bg-base-200">Go to dashboard</Link>
        </section>
      )}
    </div>
  );
}
