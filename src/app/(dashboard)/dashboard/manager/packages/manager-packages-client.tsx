"use client";

import {
  Eye,
  EyeOff,
  LoaderCircle,
  Menu as MenuIcon,
  MoreHorizontal,
  PackagePlus,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "@/components/ui-kit/motion-toast";
import { ConfirmDialog } from "@/components/ui-kit/confirm-dialog";
import { EmptyState } from "@/components/ui-kit/empty-state";
import { ErrorState } from "@/components/ui-kit/error-state";
import { LoadingSkeletons } from "@/components/ui-kit/loading-skeletons";
import { PageHeader } from "@/components/ui-kit/page-header";
import { PriceTag } from "@/components/ui-kit/price-tag";
import { StatusBadge } from "@/components/ui-kit/status-badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ApiError, apiFetch } from "@/lib/api";
import type {
  ApiEnvelope,
  CateringCategory,
  CateringPackage,
} from "@/lib/package-types";
import { managerPackagePageSchema } from "@/lib/package-types";
import { parseApiEnvelope } from "@/lib/public-api";
import { PackageFormDialog } from "./package-form-dialog";

type PackageStatusFilter = "all" | "published" | "hidden";

function getErrorMessage(error: unknown) {
  return error instanceof ApiError
    ? error.message
    : "Your packages could not be loaded.";
}

function PackageStatus({ packageItem }: { packageItem: CateringPackage }) {
  return (
    <div className="flex flex-wrap gap-2">
      <StatusBadge
        status={packageItem.status === "published" ? "Published" : "Hidden"}
      />
      <StatusBadge
        status={
          packageItem.availability === "available"
            ? "Available"
            : "Unavailable"
        }
      />
    </div>
  );
}

export function ManagerPackagesClient({
  initialSearch = "",
}: Readonly<{ initialSearch?: string }>) {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<CateringCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState(initialSearch);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [statusFilter, setStatusFilter] =
    useState<PackageStatusFilter>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [packageToEdit, setPackageToEdit] =
    useState<CateringPackage | null>(null);
  const [packageToDelete, setPackageToDelete] =
    useState<CateringPackage | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [visibilityPendingId, setVisibilityPendingId] = useState("");
  const [menuPackage, setMenuPackage] = useState<CateringPackage | null>(null);

  const fetchData = useCallback(async () => {
    const searchParams = new URLSearchParams({
      page: String(page),
      limit: "20",
    });
    if (search.trim()) searchParams.set("q", search.trim());
    if (statusFilter !== "all") searchParams.set("status", statusFilter);
    const [packageResponse, categoryResponse] = await Promise.all([
        apiFetch<unknown>(`/api/manager/packages?${searchParams}`),
        apiFetch<ApiEnvelope<CateringCategory[]>>("/api/categories"),
      ]);

    return {
      packagePage: parseApiEnvelope(packageResponse, managerPackagePageSchema),
      categories: categoryResponse.data,
    };
  }, [page, search, statusFilter]);

  useEffect(() => {
    let active = true;

    fetchData()
      .then(({ packagePage, categories: loadedCategories }) => {
        if (active) {
          setPackages(packagePage.items);
          setTotal(packagePage.total);
          setTotalPages(packagePage.totalPages);
          setCategories(loadedCategories);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(getErrorMessage(error));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [fetchData]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError("");

    try {
      const { packagePage, categories: loadedCategories } =
        await fetchData();
      setPackages(packagePage.items);
      setTotal(packagePage.total);
      setTotalPages(packagePage.totalPages);
      setCategories(loadedCategories);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [fetchData]);

  const categoriesById = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  );

  function openCreateForm() {
    setPackageToEdit(null);
    setFormOpen(true);
  }

  function openEditForm(packageItem: CateringPackage) {
    setPackageToEdit(packageItem);
    setFormOpen(true);
  }

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open);
    if (!open) {
      setPackageToEdit(null);
    }
  }

  function handleSaved(packageItem: CateringPackage) {
    setPackages((current) =>
      packageToEdit
        ? current.map((item) =>
            item.id === packageItem.id ? packageItem : item,
          )
        : [packageItem, ...current],
    );
    void loadData();
  }

  async function toggleVisibility(packageItem: CateringPackage) {
    const nextStatus =
      packageItem.status === "published" ? "hidden" : "published";
    setVisibilityPendingId(packageItem.id);

    try {
      const response = await apiFetch<ApiEnvelope<CateringPackage>>(
        `/api/manager/packages/${packageItem.id}`,
        {
          method: "PUT",
          body: JSON.stringify({ status: nextStatus }),
        },
      );
      setPackages((current) =>
        current.map((item) =>
          item.id === packageItem.id ? response.data : item,
        ),
      );
      toast.success(
        nextStatus === "hidden" ? "Package hidden." : "Package published.",
      );
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "The package status could not be changed.",
      );
    } finally {
      setVisibilityPendingId("");
    }
  }

  async function deletePackage() {
    if (!packageToDelete) {
      return;
    }

    setDeletePending(true);
    try {
      const response = await apiFetch<
        ApiEnvelope<{
          id: string;
          deleted: true;
          softDeleted: boolean;
        }>
      >(`/api/manager/packages/${packageToDelete.id}`, {
        method: "DELETE",
      });
      setPackages((current) =>
        current.filter((item) => item.id !== packageToDelete.id),
      );
      setTotal((value) => Math.max(0, value - 1));
      setPackageToDelete(null);
      void loadData();
      toast.success(
        response.data.softDeleted
          ? "Package archived to preserve booking history."
          : "Package deleted.",
      );
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "The package could not be deleted.",
      );
    } finally {
      setDeletePending(false);
    }
  }

  if (loading) {
    return <LoadingSkeletons columns={6} count={5} variant="table" />;
  }

  if (loadError) {
    return (
      <ErrorState
        description={loadError}
        onRetry={() => void loadData()}
      />
    );
  }

  return (
    <div className="space-y-7">
      <PageHeader
        actions={
          <Button
            disabled={!categories.length}
            onClick={openCreateForm}
            title={
              categories.length
                ? undefined
                : "An admin must add a category before packages can be created."
            }
          >
            <PackagePlus aria-hidden="true" />
            Create package
          </Button>
        }
        description="Create and manage the catering packages offered by your business."
        title="My packages"
      />

      {!categories.length ? (
        <p
          className="rounded-card border border-warning/30 bg-warning-surface p-4 text-sm text-warning"
          role="status"
        >
          No categories are available yet. Ask an administrator to add a
          category before creating a package.
        </p>
      ) : null}

      <section
        aria-label="Package search and filters"
        className="flex flex-col gap-3 rounded-card border border-border bg-card p-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1 space-y-2">
          <label className="text-sm font-medium" htmlFor="package-search">
            Search packages
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              className="h-11 w-full rounded-control border border-input bg-card pr-3 pl-10 text-base outline-none focus-visible:border-ring md:text-sm"
              id="package-search"
              onChange={(event) => {
                setLoading(true);
                setSearch(event.currentTarget.value);
                setPage(1);
              }}
              placeholder="Search by name, description, or category"
              type="search"
              value={search}
            />
          </div>
        </div>
        <div className="space-y-2 sm:w-56">
          <label className="text-sm font-medium" htmlFor="package-status-filter">
            Publication status
          </label>
          <select
            className="h-11 w-full rounded-control border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring"
            id="package-status-filter"
            onChange={(event) => {
              setLoading(true);
              setStatusFilter(event.currentTarget.value as PackageStatusFilter);
              setPage(1);
            }}
            value={statusFilter}
          >
            <option value="all">All packages</option>
            <option value="published">Published</option>
            <option value="hidden">Hidden</option>
          </select>
        </div>
      </section>

      {packages.length === 0 ? (
        <EmptyState
          action={
            total > 0
              ? { label: "Clear filters", onClick: () => {
                  setSearch("");
                  setStatusFilter("all");
                  setPage(1);
                } }
              : categories.length
                ? { label: "Create your first package", onClick: openCreateForm }
                : { label: "Retry", onClick: () => void loadData() }
          }
          description={
            total > 0
              ? "Try a different search or publication status."
              : categories.length
                ? "Packages you create will be managed here. Your catalog is empty right now."
                : "Ask an administrator to add a category before creating a package."
          }
          icon={PackagePlus}
          title={total > 0 ? "No matching packages" : categories.length ? "No packages yet" : "Categories unavailable"}
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">{total} packages</p>
          <div className="hidden overflow-hidden rounded-card border border-border bg-card sm:block">
            <div className="max-h-[70vh] overflow-auto">
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead className="sticky top-0 z-10 bg-muted text-foreground">
                  <tr>
                    <th className="h-12 px-4 font-semibold" scope="col">
                      Package
                    </th>
                    <th className="h-12 px-4 font-semibold" scope="col">
                      Category
                    </th>
                    <th className="h-12 px-4 font-semibold" scope="col">
                      Price
                    </th>
                    <th className="h-12 px-4 font-semibold" scope="col">
                      Minimum guests
                    </th>
                    <th className="h-12 px-4 font-semibold" scope="col">
                      Status
                    </th>
                    <th className="h-12 px-4 text-right font-semibold" scope="col">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {packages.map((packageItem) => (
                    <tr className="min-h-11" key={packageItem.id}>
                      <td className="max-w-64 px-4 py-3">
                        <p className="font-semibold">{packageItem.name}</p>
                        <p className="mt-1 line-clamp-2 text-muted-foreground">
                          {packageItem.description}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        {categoriesById.get(packageItem.categoryId) ??
                          "Unknown category"}
                      </td>
                      <td className="px-4 py-3">
                        <PriceTag
                          amount={packageItem.pricePerPerson}
                          perPerson
                        />
                      </td>
                      <td className="px-4 py-3">{packageItem.minGuests}</td>
                      <td className="px-4 py-3">
                        <PackageStatus packageItem={packageItem} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              aria-label={`Actions for ${packageItem.name}`}
                              className="inline-flex size-11 items-center justify-center rounded-control hover:bg-muted"
                            >
                              <MoreHorizontal aria-hidden="true" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuItem
                                onClick={() => setMenuPackage(packageItem)}
                              >
                                <MenuIcon aria-hidden="true" />
                                View menu
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => openEditForm(packageItem)}
                              >
                                <Pencil aria-hidden="true" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled={visibilityPendingId === packageItem.id}
                                onClick={() =>
                                  void toggleVisibility(packageItem)
                                }
                              >
                                {visibilityPendingId === packageItem.id ? (
                                  <LoaderCircle
                                    aria-hidden="true"
                                    className="size-4 animate-spin"
                                  />
                                ) : packageItem.status === "published" ? (
                                  <EyeOff aria-hidden="true" />
                                ) : (
                                  <Eye aria-hidden="true" />
                                )}
                                {packageItem.status === "published"
                                  ? "Hide"
                                  : "Publish"}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  setPackageToDelete(packageItem)
                                }
                                variant="destructive"
                              >
                                <Trash2 aria-hidden="true" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4 sm:hidden">
            {packages.map((packageItem) => (
              <article
                className="flex h-full flex-col gap-4 rounded-card border border-border bg-card p-4 shadow-sm"
                key={packageItem.id}
              >
                <div>
                  <p className="text-sm text-muted-foreground">
                    {categoriesById.get(packageItem.categoryId) ??
                      "Unknown category"}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold">
                    {packageItem.name}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                    {packageItem.description}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <PriceTag amount={packageItem.pricePerPerson} perPerson />
                  <span className="text-sm text-muted-foreground">
                    Min. {packageItem.minGuests} guests
                  </span>
                </div>
                <PackageStatus packageItem={packageItem} />
                <div className="mt-auto grid grid-cols-2 gap-2">
                  <Button
                    onClick={() => setMenuPackage(packageItem)}
                    variant="outline"
                  >
                    <MenuIcon aria-hidden="true" />
                    View menu
                  </Button>
                  <Button
                    onClick={() => openEditForm(packageItem)}
                    variant="outline"
                  >
                    <Pencil aria-hidden="true" />
                    Edit
                  </Button>
                  <Button
                    disabled={visibilityPendingId === packageItem.id}
                    onClick={() => void toggleVisibility(packageItem)}
                    variant="ghost"
                  >
                    {visibilityPendingId === packageItem.id ? (
                      <LoaderCircle
                        aria-hidden="true"
                        className="size-4 animate-spin"
                      />
                    ) : packageItem.status === "published" ? (
                      <EyeOff aria-hidden="true" />
                    ) : (
                      <Eye aria-hidden="true" />
                    )}
                    {packageItem.status === "published" ? "Hide" : "Publish"}
                  </Button>
                  <Button
                    onClick={() => setPackageToDelete(packageItem)}
                    variant="destructive"
                  >
                    <Trash2 aria-hidden="true" />
                    Delete
                  </Button>
                </div>
              </article>
            ))}
          </div>
          {totalPages > 1 ? (
            <nav aria-label="Package pages" className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">Page {page} of {totalPages}</p>
              <div className="flex gap-2">
                <Button disabled={page <= 1 || loading} onClick={() => { setLoading(true); setPage((value) => value - 1); }} variant="outline">Previous</Button>
                <Button disabled={page >= totalPages || loading} onClick={() => { setLoading(true); setPage((value) => value + 1); }} variant="outline">Next</Button>
              </div>
            </nav>
          ) : null}
        </>
      )}

      <PackageFormDialog
        categories={categories}
        onOpenChange={handleFormOpenChange}
        onSaved={handleSaved}
        open={formOpen}
        packageToEdit={packageToEdit}
      />

      <ConfirmDialog
        cancelLabel="Keep package"
        confirmLabel="Delete package"
        description="If bookings reference this package, it will be archived to preserve their package snapshots. Otherwise it will be permanently deleted."
        destructive
        onConfirm={() => void deletePackage()}
        onOpenChange={(open) => {
          if (!deletePending && !open) {
            setPackageToDelete(null);
          }
        }}
        open={Boolean(packageToDelete)}
        pending={deletePending}
        title="Delete this package?"
      />

      <Sheet
        onOpenChange={(open) => {
          if (!open) {
            setMenuPackage(null);
          }
        }}
        open={Boolean(menuPackage)}
      >
        <SheetContent
          className="w-full overflow-y-auto p-0 sm:max-w-xl"
          side="right"
        >
          <SheetHeader className="border-b border-border p-6 pr-16">
            <SheetTitle className="font-display text-2xl">
              {menuPackage?.name ?? "Package menu"}
            </SheetTitle>
            <SheetDescription>
              Menu items included with this package.
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-6 p-6">
            {menuPackage?.menuItems.length ? (
              menuPackage.menuItems.map((menuItem) => (
                <article
                  className="rounded-card border border-border bg-card p-4"
                  key={menuItem.id}
                >
                  <p className="text-xs font-semibold uppercase tracking-wide text-accent">
                    {menuItem.foodCategory}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-semibold">
                    {menuItem.name}
                  </h3>
                  {menuItem.description ? (
                    <p className="mt-2 text-sm text-muted-foreground">
                      {menuItem.description}
                    </p>
                  ) : null}
                </article>
              ))
            ) : (
              <p className="rounded-card border border-dashed border-border-strong p-6 text-center text-sm text-muted-foreground">
                This package does not have any menu items yet.
              </p>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
