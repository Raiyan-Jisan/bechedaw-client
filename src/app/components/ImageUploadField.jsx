
"use client";

import { useId, useRef, useState } from "react";
import toast from "react-hot-toast";
import { FiImage, FiTrash2, FiUploadCloud } from "react-icons/fi";
import { apiRequest } from "@/lib/api";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 5 * 1024 * 1024;

export default function ImageUploadField({
  label,
  value = "",
  onChange,
  disabled = false,
  required = false,
  previewClass = "aspect-[16/7] w-44",
}) {
  const inputRef = useRef(null);
  const inputId = useId();
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Please choose a JPG, PNG, WEBP or GIF image.");
      return;
    }

    if (file.size === 0) {
      toast.error("The selected image is empty.");
      return;
    }

    if (file.size > MAX_BYTES) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await apiRequest("/api/uploads/image", {
        method: "POST",
        body: formData,
        isFormData: true,
      });

      if (!res?.url) {
        throw new Error("Image upload failed. No image URL received.");
      }

      onChange(res.url);
      toast.success("Image uploaded successfully.");
    } catch (err) {
      toast.error(err?.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleUrlChange = (e) => {
    onChange(e.target.value);
  };

  return (
    <div>
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-sm font-medium"
      >
        {label}
      </label>

      <div className="flex flex-wrap items-start gap-4">
        <div
          className={`shrink-0 overflow-hidden border border-base-300 bg-base-200 ${previewClass}`}
        >
          {value ? (
            <img
              src={value}
              alt={`${label || "Image"} preview`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-base-content/40">
              <FiImage className="h-6 w-6" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => inputRef.current?.click()}
              disabled={disabled || uploading}
            >
              {uploading ? (
                <>
                  <span className="loading loading-spinner loading-xs" />
                  Uploading...
                </>
              ) : (
                <>
                  <FiUploadCloud />
                  Upload image
                </>
              )}
            </button>

            {value && (
              <button
                type="button"
                className="btn btn-ghost btn-sm text-error"
                onClick={() => onChange("")}
                disabled={disabled || uploading}
              >
                <FiTrash2 />
                Remove
              </button>
            )}
          </div>

          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleFile}
            disabled={disabled || uploading}
          />

          <input
            type="url"
            className="input input-bordered input-sm w-full bg-base-100"
            placeholder="...or paste an image URL"
            value={value}
            onChange={handleUrlChange}
            onBlur={() => {
              if (value) onChange(value.trim());
            }}
            disabled={disabled || uploading}
            required={required}
          />

          <p className="text-xs text-base-content/55">
            JPG, PNG, WEBP or GIF, up to 5 MB.
          </p>
        </div>
      </div>
    </div>
  );
}
