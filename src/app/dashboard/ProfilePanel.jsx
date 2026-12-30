"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";

export default function ProfilePanel({ user }) {
  const [name, setName] = useState(user.name || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [image, setImage] = useState(user.image || user.profileImage || "");
  const [saving, setSaving] = useState(false);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/api/users/me", { method: "PATCH", body: { name, phone, image } });
      toast.success("Profile updated.");
    } catch (error) {
      toast.error(error?.message || "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="max-w-2xl space-y-5 rounded-2xl border border-base-300 bg-base-100 p-6">
      <label className="form-control"><span className="label-text mb-2 font-medium">Name</span><input className="input input-bordered" required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} /></label>
      <label className="form-control"><span className="label-text mb-2 font-medium">Email</span><input className="input input-bordered" value={user.email || ""} readOnly /></label>
      <label className="form-control"><span className="label-text mb-2 font-medium">Phone</span><input className="input input-bordered" maxLength={30} value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
      <label className="form-control"><span className="label-text mb-2 font-medium">Profile image URL</span><input className="input input-bordered" type="url" maxLength={500} value={image} onChange={(event) => setImage(event.target.value)} placeholder="https://..." /></label>
      <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving..." : "Save profile"}</button>
    </form>
  );
}
