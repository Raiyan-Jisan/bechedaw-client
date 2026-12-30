"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { FiHeart } from "react-icons/fi";
import { apiRequest } from "@/lib/api";

export default function WishlistButton({ listingId }) {
  const [saved, setSaved] = useState(false);
  const [working, setWorking] = useState(false);

  const toggle = async () => {
    setWorking(true);
    try {
      await apiRequest(
        `/api/wishlist/${encodeURIComponent(listingId)}`,
        { method: saved ? "DELETE" : "POST" },
      );
      setSaved(!saved);
      toast.success(saved ? "Removed from wishlist." : "Added to wishlist.");
    } catch (error) {
      toast.error(error?.message || "Sign in as a buyer to save listings.");
    } finally {
      setWorking(false);
    }
  };

  return (
    <button type="button" className={`btn btn-outline rounded-full ${saved ? "border-accent text-accent" : ""}`} onClick={toggle} disabled={working}>
      <FiHeart aria-hidden="true" />
      {working ? "Saving..." : saved ? "Saved" : "Save to wishlist"}
    </button>
  );
}
