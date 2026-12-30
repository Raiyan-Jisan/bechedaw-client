const SERVER_URL = (process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000")
  .trim()
  .replace(/\/+$/, "");

async function getJson(path) {
  const response = await fetch(`${SERVER_URL}${path}`, { cache: "no-store" });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data?.message || `Marketplace request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function fetchCategories() {
  const data = await getJson("/api/categories");
  return data.categories;
}

export async function fetchCategory(id) {
  const data = await getJson(`/api/categories/${encodeURIComponent(id)}`);
  return data.category;
}

export async function fetchListings(filters = {}) {
  const params = new URLSearchParams();
  for (const key of ["search", "category", "minPrice", "maxPrice", "condition", "location", "sort", "page"]) {
    const value = filters[key];
    if (typeof value === "string" && value.trim()) params.set(key, value.trim());
  }
  params.set("limit", "8");
  return getJson(`/api/listings?${params.toString()}`);
}

export async function fetchListing(id) {
  const data = await getJson(`/api/listings/${encodeURIComponent(id)}`);
  return data;
}

export async function fetchListingReviews(id) {
  const data = await getJson(`/api/reviews/listing/${encodeURIComponent(id)}?page=1&limit=8`);
  return data;
}
