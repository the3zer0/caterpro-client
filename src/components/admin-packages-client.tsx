"use client";

import { useEffect, useState } from "react";
import {
  Eye,
  EyeOff,
  LoaderCircle,
  PackageOpen,
  Pencil,
  Trash2,
  Utensils,
} from "lucide-react";
import { toast } from "@/components/ui-kit/motion-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui-kit/confirm-dialog";
import { EmptyState } from "@/components/ui-kit/empty-state";
import { ErrorState } from "@/components/ui-kit/error-state";
import { LoadingSkeletons } from "@/components/ui-kit/loading-skeletons";
import { PageHeader } from "@/components/ui-kit/page-header";
import { PriceTag } from "@/components/ui-kit/price-tag";
import { StatusBadge } from "@/components/ui-kit/status-badge";
import {
  adminPackagePageSchema,
  type AdminPackage,
} from "@/lib/admin-types";
import { ApiError, apiFetch } from "@/lib/api";
import { cateringCategorySchema, type CateringCategory, type CateringPackage } from "@/lib/package-types";
import { ManagerSelect } from "@/components/manager-select";
import { PublicImage } from "@/components/public-image";
import { parseApiEnvelope } from "@/lib/public-api";
import { useApiResource } from "@/lib/use-api-resource";
import { PackageFormDialog } from "@/app/(dashboard)/dashboard/manager/packages/package-form-dialog";

function packageForEditing(item: AdminPackage): CateringPackage | null {
  if (item.status === "archived") return null;
  return {
    id: item.id,
    name: item.name,
    description: item.description,
    categoryId: item.categoryId,
    images: item.images,
    pricePerPerson: item.pricePerPerson,
    minGuests: item.minGuests,
    availability: item.availability,
    extraInfo: item.extraInfo,
    menuItems: item.menuItems,
    status: item.status,
    managerId: item.managerId,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

function AdminPackageDetails({ item, onClose }: Readonly<{ item: AdminPackage; onClose: () => void }>) {
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{item.name}</DialogTitle>
          <DialogDescription>Admin view of package information and its embedded menu.</DialogDescription>
        </DialogHeader>
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={item.status === "archived" ? "Archived" : item.status === "hidden" ? "Hidden" : "Published"} />
            <StatusBadge status={item.availability === "available" ? "Available" : "Unavailable"} />
          </div>
          {item.images.length ? (
            <ul className="grid gap-3 sm:grid-cols-3">
              {item.images.slice(0, 6).map((src, index) => (
                <li key={`${src}-${index}`}><PublicImage alt={`${item.name} image ${index + 1}`} className="aspect-[4/3] rounded-control" sizes="(min-width: 640px) 30vw, 100vw" src={src} /></li>
              ))}
            </ul>
          ) : null}
          <section className="rounded-control bg-muted/40 p-4">
            <p className="font-medium">{item.manager?.name || "Manager information unavailable"}</p>
            <p className="mt-1 break-all text-sm text-muted-foreground">{item.manager?.email || item.managerId}</p>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
              <PriceTag amount={item.pricePerPerson} perPerson />
              <span>Minimum {item.minGuests} guests</span>
            </div>
          </section>
          <p className="whitespace-pre-line text-sm leading-relaxed">{item.description}</p>
          <section>
            <h2 className="font-display text-lg font-semibold">Menu items ({item.menuItems.length})</h2>
            {item.menuItems.length ? (
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {item.menuItems.map((menuItem) => (
                  <li className="flex gap-3 rounded-control border border-border p-3" key={menuItem.id}>
                    {menuItem.image ? <PublicImage alt="" className="size-16 shrink-0 rounded-control" sizes="64px" src={menuItem.image} /> : <span className="flex size-16 shrink-0 items-center justify-center rounded-control bg-muted"><Utensils aria-hidden="true" className="size-5 text-muted-foreground" /></span>}
                    <span><span className="block font-medium">{menuItem.name}</span><span className="text-xs text-accent">{menuItem.foodCategory}</span><span className="mt-1 block text-sm text-muted-foreground">{menuItem.description}</span></span>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2 text-sm text-muted-foreground">No menu items in this package.</p>}
          </section>
          {item.extraInfo ? <section><h2 className="font-display text-lg font-semibold">Additional information</h2><p className="mt-2 whitespace-pre-line text-sm">{item.extraInfo}</p></section> : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function AdminPackagesClient() {
  const [page, setPage] = useState(1);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [availability, setAvailability] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [managerId, setManagerId] = useState("");
  const [selected, setSelected] = useState<AdminPackage | null>(null);
  const [editing, setEditing] = useState<CateringPackage | null>(null);
  const [deleting, setDeleting] = useState<AdminPackage | null>(null);
  const [pendingId, setPendingId] = useState("");
  const [categoryData, setCategoryData] = useState<CateringCategory[]>([]);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [categoryAttempt, setCategoryAttempt] = useState(0);

  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (query) params.set("q", query);
  if (status) params.set("status", status);
  if (availability) params.set("availability", availability);
  if (managerId) params.set("managerId", managerId);
  if (categoryId) params.set("categoryId", categoryId);
  const resource = useApiResource(`/api/admin/packages?${params}`, adminPackagePageSchema);

  useEffect(() => {
    const controller = new AbortController();
    void apiFetch<unknown>("/api/categories", { signal: controller.signal })
      .then((payload) => parseApiEnvelope(payload, cateringCategorySchema.array()))
      .then((categories) => {
        setCategoryData(categories);
        setCategoryError(null);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setCategoryError(error instanceof ApiError ? error.message : "Package categories could not be loaded.");
      });
    return () => controller.abort();
  }, [categoryAttempt]);

  async function changeVisibility(item: AdminPackage) {
    if (item.status === "archived") return;
    setPendingId(item.id);
    try {
      await apiFetch(`/api/admin/packages/${encodeURIComponent(item.id)}/visibility`, {
        method: "PATCH",
        body: JSON.stringify({ status: item.status === "published" ? "hidden" : "published" }),
      });
      toast.success(item.status === "published" ? "Package hidden." : "Package published.");
      resource.reload();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Package visibility could not be changed.");
    } finally {
      setPendingId("");
    }
  }

  async function deletePackage() {
    if (!deleting) return;
    setPendingId(deleting.id);
    try {
      const response = await apiFetch<{ success: true; data: { softDeleted: boolean } }>(
        `/api/admin/packages/${encodeURIComponent(deleting.id)}`,
        { method: "DELETE" },
      );
      toast.success(response.data.softDeleted ? "Package archived to preserve booking history." : "Package deleted.");
      setDeleting(null);
      resource.reload();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Package could not be removed.");
    } finally {
      setPendingId("");
    }
  }

  function applyFilters() {
    setQuery(queryInput.trim());
    setPage(1);
  }

  function clearFilters() {
    setCategoryId("");
    setManagerId("");
    setQueryInput("");
    setQuery("");
    setStatus("");
    setAvailability("");
    setPage(1);
  }

  return (
    <div className="space-y-7">
      <PageHeader description="Review all packages, edit public details, manage visibility, and preserve booking history." title="Packages" />
      <section className="grid gap-3 rounded-card border border-border bg-card p-4 sm:grid-cols-2 xl:grid-cols-4 [&_label]:min-w-0 [&_select]:w-full" aria-label="Package filters">
        <label className="grid gap-1.5 text-sm font-medium xl:col-span-2">Search packages
          <input className="h-11 rounded-control border border-input bg-background px-3 font-normal" onChange={(event) => setQueryInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") applyFilters(); }} placeholder="Name or description" value={queryInput} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">Publication
          <select className="h-11 rounded-control border border-input bg-background px-3 font-normal" onChange={(event) => { setStatus(event.target.value); setPage(1); }} value={status}>
            <option value="">All statuses</option><option value="published">Published</option><option value="hidden">Hidden</option><option value="archived">Archived</option>
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">Availability
          <select className="h-11 rounded-control border border-input bg-background px-3 font-normal" onChange={(event) => { setAvailability(event.target.value); setPage(1); }} value={availability}>
            <option value="">All availability</option><option value="available">Available</option><option value="unavailable">Unavailable</option>
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">Category
          <select className="h-11 rounded-control border border-input bg-background px-3 font-normal" onChange={(event) => { setCategoryId(event.target.value); setPage(1); }} value={categoryId}>
            <option value="">All categories</option>
            {categoryData.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <ManagerSelect onChange={(value) => { setManagerId(value); setPage(1); }} value={managerId} />
        <div className="flex flex-wrap gap-2 sm:col-span-2 xl:col-span-4">
          <Button onClick={applyFilters}>Apply filters</Button>
          <Button onClick={clearFilters} variant="outline">Clear filters</Button>
        </div>
      </section>
      {resource.loading && !resource.data ? <LoadingSkeletons variant="table" count={5} columns={6} /> : null}
      {resource.error && !resource.data ? <ErrorState description={resource.error} onRetry={resource.reload} /> : null}
      {resource.data ? (
        <>
          <p className="text-sm text-muted-foreground">{resource.data.total} packages</p>
          {!resource.data.items.length ? (
            <EmptyState action={{ label: "Clear filters", onClick: clearFilters }} description="No packages match the selected filters." icon={PackageOpen} title="No packages found" />
          ) : (
            <>
              <div className="hidden overflow-x-auto rounded-card border border-border bg-card sm:block">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead className="bg-muted"><tr>
                    <th className="h-12 px-3" scope="col">Package</th><th className="h-12 px-3" scope="col">Manager</th>
                    <th className="h-12 px-3" scope="col">Price</th><th className="h-12 px-3" scope="col">Publication</th>
                    <th className="h-12 px-3" scope="col">Availability</th><th className="h-12 px-3 text-right" scope="col">Actions</th>
                  </tr></thead>
                  <tbody className="divide-y divide-border">
                    {resource.data.items.map((item) => (
                      <tr key={item.id}>
                        <td className="px-3 py-3"><span className="block font-medium">{item.name}</span><span className="text-xs text-muted-foreground">{item.menuItems.length} menu items</span></td>
                        <td className="px-3 py-3"><span className="block">{item.manager?.name || "Unknown manager"}</span><span className="text-xs text-muted-foreground">{item.manager?.email}</span></td>
                        <td className="px-3 py-3"><PriceTag amount={item.pricePerPerson} perPerson /></td>
                        <td className="px-3 py-3"><StatusBadge status={item.status === "archived" ? "Archived" : item.status === "hidden" ? "Hidden" : "Published"} /></td>
                        <td className="px-3 py-3"><StatusBadge status={item.availability === "available" ? "Available" : "Unavailable"} /></td>
                        <td className="px-3 py-3"><PackageActions item={item} pending={pendingId === item.id} onView={() => setSelected(item)} onEdit={() => { const editable = packageForEditing(item); if (editable) { setEditing(editable); setCategoryAttempt((value) => value + 1); } }} onVisibility={() => void changeVisibility(item)} onDelete={() => setDeleting(item)} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="space-y-3 sm:hidden">
                {resource.data.items.map((item) => (
                  <article className="rounded-card border border-border bg-card p-4" key={item.id}>
                    <h2 className="font-semibold">{item.name}</h2><p className="mt-1 text-sm text-muted-foreground">{item.manager?.name || "Unknown manager"}</p>
                    <div className="mt-3 flex flex-wrap gap-2"><StatusBadge status={item.status === "archived" ? "Archived" : item.status === "hidden" ? "Hidden" : "Published"} /><StatusBadge status={item.availability === "available" ? "Available" : "Unavailable"} /></div>
                    <div className="mt-3 flex items-center justify-between"><PriceTag amount={item.pricePerPerson} perPerson /><PackageActions item={item} pending={pendingId === item.id} onView={() => setSelected(item)} onEdit={() => { const editable = packageForEditing(item); if (editable) { setEditing(editable); setCategoryAttempt((value) => value + 1); } }} onVisibility={() => void changeVisibility(item)} onDelete={() => setDeleting(item)} /></div>
                  </article>
                ))}
              </div>
              <nav aria-label="Package pages" className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">Page {resource.data.page} of {Math.max(resource.data.totalPages, 1)}</p>
                <div className="flex gap-2"><Button disabled={page <= 1 || resource.loading} onClick={() => setPage((value) => value - 1)} variant="outline">Previous</Button><Button disabled={page >= resource.data.totalPages || resource.loading} onClick={() => setPage((value) => value + 1)} variant="outline">Next</Button></div>
              </nav>
            </>
          )}
        </>
      ) : null}
      {selected ? <AdminPackageDetails item={selected} onClose={() => setSelected(null)} /> : null}
      {editing ? (
        <>
          {categoryError ? <p className="rounded-control bg-destructive/5 p-3 text-sm text-destructive" role="alert">{categoryError}</p> : null}
          <PackageFormDialog
            categories={categoryData}
            endpointBase="/api/admin/packages"
            onOpenChange={(open) => { if (!open) setEditing(null); }}
            onSaved={() => { setEditing(null); resource.reload(); }}
            open
            packageToEdit={editing}
          />
        </>
      ) : null}
      <ConfirmDialog
        cancelLabel="Keep package"
        confirmLabel="Remove package"
        description={`Remove ${deleting?.name ?? "this package"}? If any booking references it, it will be archived instead of permanently deleted.`}
        destructive
        onConfirm={() => void deletePackage()}
        onOpenChange={(open) => { if (!open) setDeleting(null); }}
        open={deleting !== null}
        pending={pendingId === deleting?.id}
        title="Remove package?"
      />
      {categoryAttempt > 0 && !categoryData.length && !categoryError ? <span className="sr-only" aria-live="polite">Loading package categories</span> : null}
    </div>
  );
}

function PackageActions({
  item,
  pending,
  onView,
  onEdit,
  onVisibility,
  onDelete,
}: Readonly<{
  item: AdminPackage;
  pending: boolean;
  onView: () => void;
  onEdit: () => void;
  onVisibility: () => void;
  onDelete: () => void;
}>) {
  return (
    <div className="flex flex-wrap sm:flex-nowrap justify-end gap-2">
      <Button aria-label={`View ${item.name} package`} onClick={onView} size="sm" variant="outline"><Eye aria-hidden="true" className="size-4" /></Button>
      {item.status !== "archived" ? (
        <>
          <Button aria-label={`Edit ${item.name} package`} onClick={onEdit} size="sm" variant="outline"><Pencil aria-hidden="true" className="size-4" /></Button>
          <Button aria-label={item.status === "published" ? `Hide ${item.name}` : `Publish ${item.name}`} disabled={pending} onClick={onVisibility} size="sm" variant="outline">
            {pending ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : item.status === "published" ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
          </Button>
        </>
      ) : null}
      <Button aria-label={`Remove ${item.name} package`} disabled={pending} onClick={onDelete} size="sm" variant="destructive"><Trash2 aria-hidden="true" className="size-4" /></Button>
    </div>
  );
}
