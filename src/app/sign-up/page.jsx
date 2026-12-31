"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiBriefcase, FiImage, FiShoppingBag, FiX } from "react-icons/fi";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PROFILE_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_PROFILE_IMAGE_BYTES = 4 * 1024 * 1024;

export default function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!profileImage) {
      setImagePreview("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(profileImage);
    setImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [profileImage]);

  const handleProfileImageChange = (event) => {
    const file = event.target.files?.[0] || null;
    event.target.value = "";
    if (!file) return;
    if (!PROFILE_IMAGE_TYPES.has(file.type)) {
      toast.error("Choose a JPG, PNG, WEBP or GIF image.");
      return;
    }
    if (file.size === 0 || file.size > MAX_PROFILE_IMAGE_BYTES) {
      toast.error("Choose a non-empty image no larger than 4 MB.");
      return;
    }
    setProfileImage(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      toast.error("Enter your name (at least 2 characters).");
      return;
    }
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      toast.error("Enter a valid email address.");
      return;
    }
    if (password.length < 6 || !/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
      toast.error("Use at least 6 characters, including an uppercase and a lowercase letter.");
      return;
    }
    if (role !== "user" && role !== "seller") {
      toast.error("Choose Buy or Sell to continue.");
      return;
    }

    setLoading(true);
    let navigating = false;
    try {
      const { error } = await authClient.signUp.email({
        name: cleanName,
        email: cleanEmail,
        password,
        role,
      });

      if (error) {
        toast.error(error.message || "Could not create your account.");
        return;
      }

      let imageWarning = "";
      if (profileImage) {
        try {
          const formData = new FormData();
          formData.append("image", profileImage);
          const uploaded = await apiRequest("/api/uploads/image", {
            method: "POST",
            body: formData,
            isFormData: true,
          });
          if (!uploaded?.url) throw new Error("No image URL was returned.");
          await apiRequest("/api/users/me", {
            method: "PATCH",
            body: { image: uploaded.url },
          });
        } catch (uploadError) {
          imageWarning = uploadError?.message || "The profile image could not be saved.";
        }
      }

      if (imageWarning) {
        toast.error(`Account created, but the profile image was not saved: ${imageWarning}`);
      } else {
        toast.success("Your Bechedaw account is ready.");
      }
      navigating = true;
      window.location.assign(role === "seller" ? "/dashboard/seller" : "/dashboard/user");
    } catch (error) {
      toast.error(error?.message || "Could not create your account.");
    } finally {
      if (!navigating) setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="grid overflow-hidden rounded-[2rem] border border-base-300 bg-base-100 shadow-sm lg:grid-cols-[0.9fr_1.1fr]">
        <div className="flex flex-col justify-between bg-primary p-8 text-primary-content sm:p-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/65">A better kind of marketplace</p>
            <h1 className="mt-5 font-heading text-4xl font-semibold leading-tight">Good things are better when they find the right person.</h1>
            <p className="mt-4 text-sm leading-6 text-white/70">Join Bechedaw to discover thoughtful local finds or give the things you love a new home.</p>
          </div>
          <p className="mt-10 text-sm font-medium text-white/60">Buy thoughtfully. Sell simply. Pass it on.</p>
        </div>

        <div className="p-6 sm:p-10">
          <h2 className="font-heading text-3xl font-semibold">Create your account</h2>
          <p className="mt-2 text-sm text-base-content/65">
            Already a member? <Link href="/sign-in" className="font-semibold text-primary hover:underline">Sign in</Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setRole("user")}
                aria-pressed={role === "user"}
                className={`rounded-2xl border p-4 text-left transition ${
                  role === "user" ? "border-primary bg-primary/5" : "border-base-300 hover:border-primary/40"
                }`}
              >
                <FiShoppingBag className="h-5 w-5 text-primary" aria-hidden="true" />
                <span className="mt-3 block font-heading font-semibold">Buy</span>
                <span className="mt-1 block text-xs text-base-content/60">Find a good thing for you.</span>
              </button>
              <button
                type="button"
                onClick={() => setRole("seller")}
                aria-pressed={role === "seller"}
                className={`rounded-2xl border p-4 text-left transition ${
                  role === "seller" ? "border-primary bg-primary/5" : "border-base-300 hover:border-primary/40"
                }`}
              >
                <FiBriefcase className="h-5 w-5 text-primary" aria-hidden="true" />
                <span className="mt-3 block font-heading font-semibold">Sell</span>
                <span className="mt-1 block text-xs text-base-content/60">Pass along something you love.</span>
              </button>
            </div>

            <label className="form-control">
              <span className="label-text mb-2 font-semibold">Your name</span>
              <input
                type="text"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="input input-bordered w-full"
                placeholder="e.g. Samira Ahmed"
                required
              />
            </label>
            <label className="form-control">
              <span className="label-text mb-2 font-semibold">Email address</span>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="input input-bordered w-full"
                placeholder="you@example.com"
                required
              />
            </label>
            <div>
              <span className="label-text mb-2 block font-semibold">Profile image <span className="font-normal text-base-content/50">(optional)</span></span>
              <div className="flex items-center gap-4 rounded-2xl border border-dashed border-base-300 p-4">
                {imagePreview ? (
                  <img src={imagePreview} alt="Selected profile preview" className="h-14 w-14 rounded-full object-cover" />
                ) : (
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <FiImage className="h-5 w-5" aria-hidden="true" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleProfileImageChange}
                    className="file-input file-input-bordered file-input-sm w-full"
                    aria-label="Choose an optional profile image"
                    disabled={loading}
                  />
                  <p className="mt-1 text-xs text-base-content/55">JPG, PNG, WEBP or GIF, up to 4 MB. Images are hosted with ImgBB.</p>
                </div>
                {profileImage && (
                  <button
                    type="button"
                    onClick={() => setProfileImage(null)}
                    className="btn btn-ghost btn-square btn-sm"
                    aria-label="Remove profile image"
                    disabled={loading}
                  >
                    <FiX aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
            <label className="form-control">
              <span className="label-text mb-2 font-semibold">Password</span>
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="input input-bordered w-full"
                placeholder="At least 6 characters"
                required
              />
              <span className="mt-2 text-xs text-base-content/55">Include at least one uppercase and one lowercase letter.</span>
            </label>
            <button type="submit" className="btn btn-primary w-full rounded-xl" disabled={loading}>
              {loading ? "Creating your account…" : `Create ${role === "seller" ? "seller" : "buyer"} account`}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
