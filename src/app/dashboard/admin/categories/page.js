"use client";

// Categories CRUD: list with package counts, create, edit and delete
// (delete is blocked with 409 while packages reference the category).

import { useState } from "react";
import { FolderPlus, Pencil, Search, Tags, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { del, get, post, put } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import PageHeader from "@/components/admin/PageHeader";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import Modal, { ConfirmDialog } from "@/components/ui/Modal";
import { Field, FormError, Input, Textarea } from "@/components/ui/Form";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import { asList, numOf, useAdminData } from "@/components/admin/helpers";

export default function AdminCategoriesPage() {
  const { data, loading, error, reload } = useAdminData(
    () => get("/admin/categories"),
    []
  );
  const categories = asList(data, ["categories"]);

  const [searchInput, setSearchInput] = useState("");
  const filtered = searchInput.trim()
    ? categories.filter((c) =>
        `${c.name || ""} ${c.slug || ""}`
          .toLowerCase()
          .includes(searchInput.trim().toLowerCase())
      )
    : categories;

  // Create / edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null); // category or null = create
  const [form, setForm] = useState({ name: "", slug: "", description: "" });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState(null);
  const [deletePending, setDeletePending] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", slug: "", description: "" });
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({
      name: cat.name || "",
      slug: cat.slug || "",
      description: cat.description || "",
    });
    setFormError("");
    setModalOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.name.trim()) {
      setFormError("Name is required.");
      return;
    }
    const body = { name: form.name.trim() };
    if (form.slug.trim()) body.slug = form.slug.trim();
    if (form.description !== undefined) body.description = form.description;

    setSaving(true);
    try {
      if (editing) {
        await put(`/admin/categories/${editing.id}`, body);
        toast.success("Category updated");
      } else {
        await post("/admin/categories", body);
        toast.success("Category created");
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      toast.error(err.message || "Could not save this category");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    try {
      await del(`/admin/categories/${deleting.id}`);
      toast.success(`Category “${deleting.name}” deleted`);
      setDeleting(null);
      reload();
    } catch (err) {
      // 409 → packages still reference this category; show the server message.
      toast.error(err.message || "Could not delete this category");
    } finally {
      setDeletePending(false);
    }
  };

  const header = (
    <PageHeader
      title="Categories"
      subtitle="Organise catering packages into browseable categories — each one shows how many packages use it."
      action={
        <Button size="sm" onClick={openCreate}>
          <FolderPlus size={15} /> Add category
        </Button>
      }
    />
  );

  if (loading && !data) {
    return (
      <>
        {header}
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full rounded-2xl" />
          ))}
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        {header}
        <Card>
          <ErrorState
            title="Could not load categories"
            message={error.message}
            onRetry={reload}
          />
        </Card>
      </>
    );
  }

  const hasFilter = Boolean(searchInput.trim());

  return (
    <>
      {header}

      {categories.length > 0 && (
        <div className="mb-6 max-w-md relative">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
            aria-hidden
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Filter categories…"
            aria-label="Filter categories"
            className="w-full rounded-xl border border-line bg-white pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15 outline-none"
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={Tags}
            title={
              hasFilter
                ? "No categories match your filter"
                : "No categories yet"
            }
            message={
              hasFilter
                ? `Nothing found for “${searchInput.trim()}”.`
                : "Create categories so customers can browse packages by occasion or cuisine."
            }
            action={
              hasFilter ? (
                <Button variant="secondary" size="sm" onClick={() => setSearchInput("")}>
                  Clear filter
                </Button>
              ) : (
                <Button size="sm" onClick={openCreate}>
                  <FolderPlus size={15} /> Add category
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((cat) => (
            <Card key={cat.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-semibold text-ink truncate">
                    {cat.name || "—"}
                  </h3>
                  <p className="text-xs font-mono text-muted truncate mt-0.5">
                    {cat.slug || "—"}
                  </p>
                </div>
                <Badge tone="brand">
                  {numOf(cat, ["packageCount"], 0) || 0} pkg
                  {(numOf(cat, ["packageCount"], 0) || 0) === 1 ? "" : "s"}
                </Badge>
              </div>

              <p className="text-sm text-muted mt-3 leading-relaxed flex-1 line-clamp-3">
                {cat.description || "No description yet."}
              </p>

              <div className="flex items-center justify-between gap-3 mt-4 pt-4 border-t border-line">
                <span className="text-xs text-muted">{formatDate(cat.createdAt)}</span>
                <div className="flex items-center gap-2">
                  <Button size="xs" variant="secondary" onClick={() => openEdit(cat)}>
                    <Pencil size={13} /> Edit
                  </Button>
                  <Button size="xs" variant="ghost" onClick={() => setDeleting(cat)}>
                    <Trash2 size={13} /> Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create / edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit category" : "Add category"}
        subtitle={editing ? editing.name : "New browseable category"}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={submit} loading={saving}>
              {editing ? "Save changes" : "Create category"}
            </Button>
          </>
        }
      >
        <form onSubmit={submit} className="space-y-4">
          <Field label="Name" htmlFor="cat-name" required>
            <Input
              id="cat-name"
              value={form.name}
              onChange={set("name")}
              maxLength={100}
              placeholder="Wedding"
            />
          </Field>
          <Field
            label="Slug"
            htmlFor="cat-slug"
            hint="auto-generated from the name when left blank"
          >
            <Input
              id="cat-slug"
              value={form.slug}
              onChange={set("slug")}
              maxLength={100}
              placeholder="wedding"
            />
          </Field>
          <Field label="Description" htmlFor="cat-desc">
            <Textarea
              id="cat-desc"
              value={form.description}
              onChange={set("description")}
              rows={3}
              maxLength={2000}
              placeholder="What kind of events does this category cover?"
            />
          </Field>
          <FormError message={formError} />
          <button type="submit" className="hidden" aria-hidden />
        </form>
      </Modal>

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deletePending}
        title="Delete this category?"
        message={
          deleting
            ? `“${deleting.name}” will be permanently removed. Categories that still have packages using them cannot be deleted.`
            : ""
        }
        confirmLabel="Delete category"
      />
    </>
  );
}
