"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";

const EMPTY_FORM = { name: "", slug: "", description: "", image: "", isActive: true };

export default function CategoriesManager() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState("");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "8" });
      if (search) params.set("search", search);
      const data = await apiRequest(`/api/categories/admin?${params.toString()}`);
      setCategories(data.categories || []);
      setTotalPages(data.totalPages || 0);
    } catch (error) {
      toast.error(error?.message || "Could not load categories.");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const startEdit = (category) => {
    setEditingId(category._id);
    setForm({
      name: category.name || "",
      slug: category.slug || "",
      description: category.description || "",
      image: category.image || "",
      isActive: category.isActive !== false,
    });
    document.getElementById("category-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const cancelEdit = () => {
    setEditingId("");
    setForm(EMPTY_FORM);
  };

  const saveCategory = async (event) => {
    event.preventDefault();
    setWorking(true);
    try {
      await apiRequest(
        editingId ? `/api/categories/${encodeURIComponent(editingId)}` : "/api/categories",
        { method: editingId ? "PATCH" : "POST", body: form },
      );
      toast.success(editingId ? "Category updated." : "Category created.");
      cancelEdit();
      await loadCategories();
    } catch (error) {
      toast.error(error?.message || "Could not save this category.");
    } finally {
      setWorking(false);
    }
  };

  const removeCategory = async (category) => {
    if (!window.confirm(`Delete category “${category.name}”? Categories with listings cannot be deleted.`)) return;
    setWorking(true);
    try {
      await apiRequest(`/api/categories/${encodeURIComponent(category._id)}`, { method: "DELETE" });
      toast.success("Category deleted.");
      if (editingId === category._id) cancelEdit();
      await loadCategories();
    } catch (error) {
      toast.error(error?.message || "Could not delete this category.");
    } finally {
      setWorking(false);
    }
  };

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <form id="category-form" onSubmit={saveCategory} className="h-fit scroll-mt-24 rounded-3xl border border-base-300 bg-base-100 p-5 sm:p-7">
        <p className="text-xs font-bold uppercase tracking-widest text-secondary">{editingId ? "Edit category" : "New category"}</p>
        <h2 className="mt-2 font-heading text-2xl font-semibold">{editingId ? "Update category details" : "Add a marketplace category"}</h2>
        <label className="form-control mt-5">
          <span className="label-text mb-1.5 text-sm font-semibold">Name</span>
          <input name="name" value={form.name} onChange={updateForm} minLength={2} maxLength={80} required className="input input-bordered w-full" />
        </label>
        <label className="form-control mt-4">
          <span className="label-text mb-1.5 text-sm font-semibold">Slug</span>
          <input name="slug" value={form.slug} onChange={updateForm} maxLength={80} required className="input input-bordered w-full" placeholder="home-living" />
        </label>
        <label className="form-control mt-4">
          <span className="label-text mb-1.5 text-sm font-semibold">Description</span>
          <textarea name="description" value={form.description} onChange={updateForm} maxLength={300} rows={4} className="textarea textarea-bordered w-full" />
        </label>
        <label className="form-control mt-4">
          <span className="label-text mb-1.5 text-sm font-semibold">Image URL</span>
          <input name="image" type="url" value={form.image} onChange={updateForm} maxLength={500} className="input input-bordered w-full" placeholder="https://..." />
        </label>
        <label className="label mt-4 cursor-pointer justify-start gap-3">
          <input type="checkbox" className="checkbox checkbox-primary" checked={form.isActive} onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))} />
          <span className="label-text font-semibold">Active category</span>
        </label>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="submit" className="btn btn-primary rounded-full px-6" disabled={working}>
            {working ? "Saving..." : editingId ? "Save changes" : "Create category"}
          </button>
          {editingId && <button type="button" className="btn btn-ghost rounded-full" onClick={cancelEdit} disabled={working}>Cancel</button>}
        </div>
      </form>

      <div>
        <form onSubmit={submitSearch} className="flex gap-2">
          <input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} className="input input-bordered min-w-0 flex-1" placeholder="Search category names or slugs" />
          <button type="submit" className="btn btn-outline">Search</button>
        </form>
        {loading ? (
          <div className="mt-4 space-y-3" aria-busy="true">{[1, 2, 3].map((item) => <div key={item} className="skeleton h-24 rounded-2xl" />)}</div>
        ) : categories.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-base-300 p-8 text-center text-sm text-base-content/60">No categories found.</div>
        ) : (
          <div className="mt-4 space-y-3">
            {categories.map((category) => (
              <article key={category._id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-base-300 bg-base-100 p-4">
                <div className="min-w-0">
                  <h3 className="font-heading text-lg font-semibold">{category.name}</h3>
                  <p className="text-xs text-base-content/55">{category.slug}</p>
                  {category.description && <p className="mt-1 line-clamp-2 text-sm text-base-content/65">{category.description}</p>}
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => startEdit(category)} disabled={working}>Edit</button>
                  <button type="button" className="btn btn-ghost btn-sm text-error" onClick={() => removeCategory(category)} disabled={working}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
        {totalPages > 1 && (
          <div className="mt-5 flex items-center justify-between">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page <= 1}>Previous</button>
            <span className="text-sm text-base-content/60">Page {page} of {totalPages}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setPage((value) => Math.min(totalPages, value + 1))} disabled={page >= totalPages}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
