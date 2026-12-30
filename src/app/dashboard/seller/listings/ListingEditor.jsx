"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import ImageUploadField from "@/app/components/ImageUploadField";
import { apiRequest } from "@/lib/api";

const EMPTY_VALUES = {
  title: "",
  description: "",
  price: "",
  categorySlug: "",
  condition: "used",
  location: "",
  images: [],
};
const CONDITIONS = ["new", "like-new", "used", "refurbished"];

export default function ListingEditor({ listingId = "" }) {
  const router = useRouter();
  const [values, setValues] = useState(EMPTY_VALUES);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [categoryData, listingData] = await Promise.all([
        apiRequest("/api/categories", { auth: false }),
        listingId
          ? apiRequest(`/api/listings/mine/${encodeURIComponent(listingId)}`)
          : Promise.resolve(null),
      ]);
      setCategories(categoryData.categories || []);
      if (listingData?.listing) {
        const listing = listingData.listing;
        setValues({
          title: listing.title || "",
          description: listing.description || "",
          price: String(listing.price || ""),
          categorySlug: listing.categorySlug || "",
          condition: listing.condition || "used",
          location: listing.location || "",
          images: listing.images || [],
        });
      } else {
        setValues(EMPTY_VALUES);
      }
    } catch (error) {
      setLoadError(error?.message || "Could not load listing details.");
      toast.error(error?.message || "Could not load listing details.");
    } finally {
      setLoading(false);
    }
  }, [listingId]);

  useEffect(() => {
    load();
  }, [load]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const updateImage = (index, value) => {
    setValues((current) => {
      const images = [...current.images];
      images[index] = value;
      return { ...current, images };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const images = values.images.map((image) => image.trim()).filter(Boolean);
    if (images.length < 1 || images.length > 5) {
      toast.error("Add at least one image and no more than five.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...values,
        price: Number(values.price),
        images,
      };
      const result = await apiRequest(
        listingId ? `/api/listings/${encodeURIComponent(listingId)}` : "/api/listings",
        { method: listingId ? "PATCH" : "POST", body: payload },
      );
      toast.success(listingId ? "Listing updated." : "Listing submitted for review.");
      router.push("/dashboard/seller/listings");
      router.refresh();
      return result;
    } catch (error) {
      toast.error(error?.message || "Could not save this listing.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="mt-8 space-y-4" aria-busy="true"><div className="skeleton h-64 rounded-3xl" /><div className="skeleton h-64 rounded-3xl" /></div>;
  }

  if (loadError) {
    return (
      <div className="mt-8 rounded-3xl border border-error/30 bg-base-100 p-8">
        <p className="text-sm text-error">{loadError}</p>
        <button type="button" className="btn btn-outline btn-sm mt-4" onClick={load}>Try again</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-7">
      <section className="grid gap-5 rounded-3xl border border-base-300 bg-base-100 p-5 sm:grid-cols-2 sm:p-7">
        <label className="form-control sm:col-span-2">
          <span className="label-text mb-1.5 text-sm font-semibold">Listing title</span>
          <input name="title" value={values.title} onChange={updateField} minLength={4} maxLength={120} required className="input input-bordered w-full" placeholder="A clear, specific title" />
        </label>
        <label className="form-control sm:col-span-2">
          <span className="label-text mb-1.5 text-sm font-semibold">Description</span>
          <textarea name="description" value={values.description} onChange={updateField} minLength={10} maxLength={3000} required rows={6} className="textarea textarea-bordered w-full" placeholder="Describe its condition, features, and anything a buyer should know." />
        </label>
        <label className="form-control">
          <span className="label-text mb-1.5 text-sm font-semibold">Price (BDT)</span>
          <input name="price" type="number" value={values.price} onChange={updateField} min="1" step="1" required className="input input-bordered w-full" />
        </label>
        <label className="form-control">
          <span className="label-text mb-1.5 text-sm font-semibold">Category</span>
          <select name="categorySlug" value={values.categorySlug} onChange={updateField} required className="select select-bordered w-full">
            <option value="" disabled>Select a category</option>
            {categories.map((category) => <option key={category._id} value={category.slug}>{category.name}</option>)}
          </select>
        </label>
        <label className="form-control">
          <span className="label-text mb-1.5 text-sm font-semibold">Condition</span>
          <select name="condition" value={values.condition} onChange={updateField} required className="select select-bordered w-full">
            {CONDITIONS.map((condition) => <option key={condition} value={condition}>{condition.replace("-", " ")}</option>)}
          </select>
        </label>
        <label className="form-control">
          <span className="label-text mb-1.5 text-sm font-semibold">Location</span>
          <input name="location" value={values.location} onChange={updateField} minLength={2} maxLength={120} required className="input input-bordered w-full" placeholder="Neighborhood, city" />
        </label>
      </section>

      <section className="rounded-3xl border border-base-300 bg-base-100 p-5 sm:p-7">
        <div>
          <h2 className="font-heading text-xl font-semibold">Listing photos</h2>
          <p className="mt-1 text-sm text-base-content/60">Upload up to five JPG, PNG, WEBP or GIF images.</p>
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {Array.from({ length: 5 }, (_, index) => (
            <ImageUploadField
              key={index}
              label={`Photo ${index + 1}${index === 0 ? " (cover)" : ""}`}
              value={values.images[index] || ""}
              onChange={(value) => updateImage(index, value)}
              previewClass="aspect-[4/3] w-40"
              disabled={saving}
            />
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn btn-primary rounded-full px-7" disabled={saving || categories.length === 0}>
          {saving ? <><span className="loading loading-spinner loading-sm" />Saving...</> : listingId ? "Save changes" : "Submit for review"}
        </button>
        <Link href="/dashboard/seller/listings" className="btn btn-ghost rounded-full">Cancel</Link>
      </div>
    </form>
  );
}
