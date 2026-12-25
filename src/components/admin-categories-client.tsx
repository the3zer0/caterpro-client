"use client";

import { useState, type FormEvent } from "react";
import { FolderTree, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "@/components/ui-kit/motion-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui-kit/confirm-dialog";
import { EmptyState } from "@/components/ui-kit/empty-state";
import { ErrorState } from "@/components/ui-kit/error-state";
import { LoadingSkeletons } from "@/components/ui-kit/loading-skeletons";
import { PageHeader } from "@/components/ui-kit/page-header";
import {
  adminCategoryInputSchema,
  adminCategoryPageSchema,
  type AdminCategory,
} from "@/lib/admin-types";
import { ApiError, apiFetch } from "@/lib/api";
import { useApiResource } from "@/lib/use-api-resource";

const blankCategory = {
  name: "",
  slug: "",
  description: "",
  image: "",
  icon: "",
};

function CategoryForm({
  open,
  category,
  onClose,
  onSaved,
}: Readonly<{
  open: boolean;
  category: AdminCategory | null;
  onClose: () => void;
  onSaved: () => void;
}>) {
  // The parent remounts this form for every open, so props seed the fields.
  const [values, setValues] = useState(
    category
      ? {
          name: category.name,
          slug: category.slug,
          description: category.description,
          image: category.image ?? "",
          icon: category.icon ?? "",
        }
      : blankCategory,
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = adminCategoryInputSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string") nextErrors[key] ??= issue.message;
      }
      setErrors(nextErrors);
      toast.error("Check the highlighted category details.");
      return;
    }
    setSaving(true);
    try {
      await apiFetch(
        category
          ? `/api/admin/categories/${encodeURIComponent(category.id)}`
          : "/api/admin/categories",
        {
          method: category ? "PUT" : "POST",
          body: JSON.stringify(parsed.data),
        },
      );
      toast.success(category ? "Category updated." : "Category created.");
      onSaved();
      onClose();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Category could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => { if (!nextOpen) onClose(); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{category ? "Edit category" : "Add category"}</DialogTitle>
          <DialogDescription>Set the public name, URL slug, description, and optional imagery.</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={(event) => void submit(event)}>
          {([
            ["name", "Name", "text"],
            ["slug", "Slug", "text"],
            ["description", "Description", "text"],
            ["image", "Image URL", "url"],
            ["icon", "Icon name", "text"],
          ] as const).map(([field, label, type]) => (
            <div className="grid gap-1.5" key={field}>
              <label className="text-sm font-medium" htmlFor={`category-${field}`}>{label}{field === "image" || field === "icon" ? " (optional)" : ""}</label>
              <input
                aria-describedby={errors[field] ? `category-${field}-error` : undefined}
                aria-invalid={Boolean(errors[field])}
                className="min-h-11 rounded-control border border-input bg-background px-3 outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
                id={`category-${field}`}
                onChange={(event) => {
                  setValues((current) => ({ ...current, [field]: event.target.value }));
                  setErrors((current) => ({ ...current, [field]: "" }));
                }}
                type={type}
                value={values[field]}
              />
              {errors[field] ? <p className="text-sm text-destructive" id={`category-${field}-error`}>{errors[field]}</p> : null}
            </div>
          ))}
          <DialogFooter>
            <Button disabled={saving} onClick={onClose} type="button" variant="outline">Cancel</Button>
            <Button disabled={saving} type="submit">
              {saving ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : null}
              {saving ? "Saving…" : category ? "Save changes" : "Create category"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AdminCategoriesClient() {
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [deleting, setDeleting] = useState<AdminCategory | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const endpoint = `/api/admin/categories?page=${page}&limit=20`;
  const resource = useApiResource(endpoint, adminCategoryPageSchema);

  function openForm(category: AdminCategory | null) {
    setEditing(category);
    setFormKey((value) => value + 1);
    setFormOpen(true);
  }

  function startCreate() {
    openForm(null);
  }

  async function deleteCategory() {
    if (!deleting) return;
    setDeletePending(true);
    try {
      await apiFetch(`/api/admin/categories/${encodeURIComponent(deleting.id)}`, { method: "DELETE" });
      toast.success("Category deleted.");
      setDeleting(null);
      resource.reload();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Category could not be deleted.");
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <div className="space-y-7">
      <PageHeader
        description="Manage categories shown in the public catering catalogue."
        title="Categories"
        actions={<Button onClick={startCreate}><Plus aria-hidden="true" className="size-4" />Add category</Button>}
      />
      {resource.loading && !resource.data ? <LoadingSkeletons variant="table" count={5} columns={4} /> : null}
      {resource.error && !resource.data ? <ErrorState description={resource.error} onRetry={resource.reload} /> : null}
      {resource.data ? (
        <>
          <p className="text-sm text-muted-foreground">{resource.data.total} categories</p>
          {resource.data.items.length === 0 ? (
            <EmptyState
              action={{ label: "Add category", onClick: startCreate }}
              description="Categories will appear here after an administrator creates them."
              icon={FolderTree}
              title="No categories yet"
            />
          ) : (
            <>
              <div className="hidden overflow-x-auto rounded-card border border-border bg-card sm:block">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead className="bg-muted"><tr>
                    <th className="h-12 px-4" scope="col">Name</th>
                    <th className="h-12 px-4" scope="col">Slug</th>
                    <th className="h-12 px-4" scope="col">Description</th>
                    <th className="h-12 px-4 text-right" scope="col">Actions</th>
                  </tr></thead>
                  <tbody className="divide-y divide-border">
                    {resource.data.items.map((category) => (
                      <tr key={category.id}>
                        <td className="px-4 py-3 font-medium">{category.name}</td>
                        <td className="px-4 py-3 font-mono text-xs">{category.slug}</td>
                        <td className="max-w-sm px-4 py-3 text-muted-foreground">{category.description || "—"}</td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <Button onClick={() => openForm(category)} size="sm" variant="outline"><Pencil aria-hidden="true" className="size-4" />Edit</Button>
                            <Button onClick={() => setDeleting(category)} size="sm" variant="destructive"><Trash2 aria-hidden="true" className="size-4" />Delete</Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul className="space-y-3 sm:hidden">
                {resource.data.items.map((category) => (
                  <li className="rounded-card border border-border bg-card p-4" key={category.id}>
                    <h2 className="font-semibold">{category.name}</h2>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">{category.slug}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{category.description || "No description."}</p>
                    <div className="mt-4 flex gap-2">
                      <Button className="flex-1" onClick={() => openForm(category)} variant="outline"><Pencil aria-hidden="true" className="size-4" />Edit</Button>
                      <Button className="flex-1" onClick={() => setDeleting(category)} variant="destructive"><Trash2 aria-hidden="true" className="size-4" />Delete</Button>
                    </div>
                  </li>
                ))}
              </ul>
              <nav aria-label="Category pages" className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">Page {resource.data.page} of {Math.max(resource.data.totalPages, 1)}</p>
                <div className="flex gap-2">
                  <Button disabled={page <= 1 || resource.loading} onClick={() => setPage((value) => value - 1)} variant="outline">Previous</Button>
                  <Button disabled={page >= resource.data.totalPages || resource.loading} onClick={() => setPage((value) => value + 1)} variant="outline">Next</Button>
                </div>
              </nav>
            </>
          )}
        </>
      ) : null}
      <CategoryForm
        category={editing}
        key={formKey}
        onClose={() => setFormOpen(false)}
        onSaved={resource.reload}
        open={formOpen}
      />
      <ConfirmDialog
        cancelLabel="Keep category"
        confirmLabel="Delete category"
        description={`Delete ${deleting?.name ?? "this category"}? Categories used by a package cannot be removed.`}
        destructive
        onConfirm={() => void deleteCategory()}
        onOpenChange={(open) => { if (!open) setDeleting(null); }}
        open={deleting !== null}
        pending={deletePending}
        title="Delete category?"
      />
    </div>
  );
}
