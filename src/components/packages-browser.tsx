"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { z } from "zod";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import {
  cateringCategorySchema,
  packageListSchema,
  type CateringCategory,
  type PublicPackageList,
} from "@/lib/package-types";
import { parseApiEnvelope } from "@/lib/public-api";
import { PackageCard } from "@/components/package-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CardGridSkeleton } from "@/components/ui-kit/loading-skeletons";
import { EmptyState } from "@/components/ui-kit/empty-state";
import { ErrorState } from "@/components/ui-kit/error-state";

const categoryListSchema = z.array(cateringCategorySchema);
const sortSchema = z.enum(["newest", "price_asc", "price_desc"]);
const numericFilterSchema = z.union([
  z.literal(""),
  z.string().regex(/^\d+(?:\.\d{1,2})?$/, "Enter a valid non-negative price."),
]);
const filterSchema = z
  .object({
    category: z.string(),
    minPrice: numericFilterSchema,
    maxPrice: numericFilterSchema,
    sort: sortSchema,
  })
  .strict()
  .superRefine(({ minPrice, maxPrice }, context) => {
    if (
      minPrice &&
      maxPrice &&
      Number(minPrice) > Number(maxPrice)
    ) {
      context.addIssue({
        code: "custom",
        message: "Minimum price cannot exceed maximum price.",
        path: ["minPrice"],
      });
    }
  });

type CatalogState = Readonly<{
  data: PublicPackageList | null;
  loading: boolean;
  error: string | null;
}>;

type CategoryResource = Readonly<{
  data: CateringCategory[] | null;
  error: string | null;
  completedAttempt: number;
}>;

const pageSize = 12;

function getPositiveInteger(value: string | null, fallback: number): number {
  if (!value || !/^\d+$/.test(value)) {
    return fallback;
  }
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function makeApiQuery(search: URLSearchParams): string {
  const query = new URLSearchParams();
  const term = search.get("q")?.trim().slice(0, 100);
  const category = search.get("category")?.trim();
  const minPrice = search.get("minPrice");
  const maxPrice = search.get("maxPrice");
  const sort = search.get("sort");

  if (term) query.set("q", term);
  if (category) query.set("category", category);
  if (minPrice && /^\d+(?:\.\d{1,2})?$/.test(minPrice)) {
    query.set("minPrice", minPrice);
  }
  if (maxPrice && /^\d+(?:\.\d{1,2})?$/.test(maxPrice)) {
    query.set("maxPrice", maxPrice);
  }
  if (sort === "price_asc" || sort === "price_desc") {
    query.set("sort", sort);
  }
  query.set("page", String(getPositiveInteger(search.get("page"), 1)));
  query.set("limit", String(pageSize));

  return query.toString();
}

export function PackagesBrowser() {
  const rawSearch = useSearchParams().toString();
  const [categoryAttempt, setCategoryAttempt] = useState(0);
  const [categoryResource, setCategoryResource] = useState<CategoryResource>({
    data: null,
    error: null,
    completedAttempt: -1,
  });
  const retryCategories = useCallback(
    () => setCategoryAttempt((value) => value + 1),
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    void apiFetch<unknown>("/api/categories", { signal: controller.signal })
      .then((payload) => parseApiEnvelope(payload, categoryListSchema))
      .then((data) =>
        setCategoryResource({
          data,
          error: null,
          completedAttempt: categoryAttempt,
        }),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setCategoryResource({
          data: null,
          error:
            error instanceof Error
              ? error.message
              : "Unable to load categories.",
          completedAttempt: categoryAttempt,
        });
      });

    return () => controller.abort();
  }, [categoryAttempt]);

  return (
    <PackagesBrowserContent
      categories={categoryResource.data ?? []}
      categoriesError={
        categoryResource.completedAttempt === categoryAttempt
          ? categoryResource.error
          : null
      }
      categoriesLoading={
        categoryResource.completedAttempt !== categoryAttempt
      }
      onRetryCategories={retryCategories}
      rawSearch={rawSearch}
    />
  );
}

function PackagesBrowserContent({
  rawSearch,
  categories,
  categoriesLoading,
  categoriesError,
  onRetryCategories,
}: Readonly<{
  rawSearch: string;
  categories: CateringCategory[];
  categoriesLoading: boolean;
  categoriesError: string | null;
  onRetryCategories: () => void;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const initialUrl = new URLSearchParams(rawSearch);
  const [searchTerm, setSearchTerm] = useState(initialUrl.get("q") ?? "");
  const [category, setCategory] = useState(initialUrl.get("category") ?? "");
  const [minPrice, setMinPrice] = useState(initialUrl.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(initialUrl.get("maxPrice") ?? "");
  const [sort, setSort] = useState(
    sortSchema.safeParse(initialUrl.get("sort")).data ?? "newest",
  );
  const [filterError, setFilterError] = useState<string | null>(null);
  const [syncedSearch, setSyncedSearch] = useState(rawSearch);
  const [submittedTerm, setSubmittedTerm] = useState(initialUrl.get("q") ?? "");

  // Follow the URL when it changes through links or the back button. Keep the
  // text the visitor is still typing when the change came from this search box.
  if (syncedSearch !== rawSearch) {
    setSyncedSearch(rawSearch);
    setCategory(initialUrl.get("category") ?? "");
    setMinPrice(initialUrl.get("minPrice") ?? "");
    setMaxPrice(initialUrl.get("maxPrice") ?? "");
    setSort(sortSchema.safeParse(initialUrl.get("sort")).data ?? "newest");
    const urlTerm = initialUrl.get("q") ?? "";
    if (urlTerm !== submittedTerm) {
      setSearchTerm(urlTerm);
      setSubmittedTerm(urlTerm);
    }
  }
  const [catalogResource, setCatalogResource] = useState<{
    data: PublicPackageList | null;
    error: string | null;
    requestKey: string;
  }>({ data: null, error: null, requestKey: "" });
  const [catalogAttempt, setCatalogAttempt] = useState(0);

  const apiQuery = useMemo(
    () => makeApiQuery(new URLSearchParams(rawSearch)),
    [rawSearch],
  );
  const catalogKey = `${apiQuery}\u0000${catalogAttempt}`;

  const replaceQuery = useCallback(
    (params: URLSearchParams) => {
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router],
  );

  useEffect(() => {
    const normalizedTerm = searchTerm.trim();
    const current = new URLSearchParams(rawSearch);
    if ((current.get("q") ?? "") === normalizedTerm) {
      return;
    }

    const timeout = window.setTimeout(() => {
      if (normalizedTerm) {
        current.set("q", normalizedTerm);
      } else {
        current.delete("q");
      }
      current.delete("page");
      setSubmittedTerm(normalizedTerm);
      replaceQuery(current);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [rawSearch, replaceQuery, searchTerm]);

  useEffect(() => {
    const controller = new AbortController();

    void apiFetch<unknown>(`/api/packages?${apiQuery}`, {
      signal: controller.signal,
    })
      .then((payload) => packageListSchema.parse(payload))
      .then((data) =>
        setCatalogResource({
          data,
          error: null,
          requestKey: catalogKey,
        }),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setCatalogResource({
          data: null,
          requestKey: catalogKey,
          error:
            error instanceof Error
              ? error.message
              : "Unable to load catering packages.",
        });
      });

    return () => controller.abort();
  }, [apiQuery, catalogKey]);

  const catalog: CatalogState = {
    ...catalogResource,
    loading: catalogResource.requestKey !== catalogKey,
  };

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = filterSchema.safeParse({
      category,
      minPrice: minPrice.trim(),
      maxPrice: maxPrice.trim(),
      sort,
    });

    if (!result.success) {
      setFilterError(result.error.issues[0]?.message ?? "Check your filters.");
      return;
    }

    setFilterError(null);
    const next = new URLSearchParams(rawSearch);
    const term = searchTerm.trim();
    setSubmittedTerm(term);
    if (term) next.set("q", term);
    else next.delete("q");
    if (result.data.category) next.set("category", result.data.category);
    else next.delete("category");
    if (result.data.minPrice) next.set("minPrice", result.data.minPrice);
    else next.delete("minPrice");
    if (result.data.maxPrice) next.set("maxPrice", result.data.maxPrice);
    else next.delete("maxPrice");
    if (result.data.sort !== "newest") next.set("sort", result.data.sort);
    else next.delete("sort");
    next.delete("page");
    replaceQuery(next);
  }

  function clearFilters() {
    setSearchTerm("");
    setSubmittedTerm("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setFilterError(null);
    router.replace(pathname, { scroll: false });
  }

  const currentPage = getPositiveInteger(
    new URLSearchParams(rawSearch).get("page"),
    1,
  );
  const hasFilters = Boolean(
    searchTerm.trim() ||
      category ||
      minPrice ||
      maxPrice ||
      sort !== "newest" ||
      currentPage > 1,
  );

  function changePage(page: number) {
    const next = new URLSearchParams(rawSearch);
    next.set("page", String(page));
    replaceQuery(next);
  }

  return (
    <div>
      <form
        className="@container rounded-card border border-border bg-card p-4 sm:p-6"
        onSubmit={applyFilters}
      >
        <div className="grid gap-4 @md:grid-cols-2 @4xl:grid-cols-[minmax(14rem,2fr)_repeat(4,minmax(8rem,1fr))] @4xl:items-end">
          <div className="@md:col-span-2 @4xl:col-span-1">
            <Label htmlFor="package-search">Search packages</Label>
            <div className="relative mt-1">
              <Search
                aria-hidden="true"
                className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                autoComplete="off"
                className="pl-10"
                id="package-search"
                maxLength={100}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search by package name"
                type="search"
                value={searchTerm}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="package-category">Category</Label>
            <select
              className="mt-1 h-11 w-full rounded-control border border-input bg-card px-3 text-sm"
              disabled={categoriesLoading || Boolean(categoriesError)}
              id="package-category"
              onChange={(event) => setCategory(event.target.value)}
              value={category}
            >
              <option value="">
                {categoriesLoading ? "Loading…" : "All categories"}
              </option>
              {categories.map((item) => (
                <option key={item.id} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="package-min-price">Min price (BDT)</Label>
            <Input
              className="mt-1"
              id="package-min-price"
              inputMode="decimal"
              min="0"
              onChange={(event) => setMinPrice(event.target.value)}
              placeholder="Any"
              type="number"
              value={minPrice}
            />
          </div>
          <div>
            <Label htmlFor="package-max-price">Max price (BDT)</Label>
            <Input
              className="mt-1"
              id="package-max-price"
              inputMode="decimal"
              min="0"
              onChange={(event) => setMaxPrice(event.target.value)}
              placeholder="Any"
              type="number"
              value={maxPrice}
            />
          </div>
          <div>
            <Label htmlFor="package-sort">Sort by</Label>
            <select
              className="mt-1 h-11 w-full rounded-control border border-input bg-card px-3 text-sm"
              id="package-sort"
              onChange={(event) => {
                const result = sortSchema.safeParse(event.target.value);
                if (!result.success) return;
                setSort(result.data);
                const next = new URLSearchParams(rawSearch);
                if (result.data === "newest") next.delete("sort");
                else next.set("sort", result.data);
                next.delete("page");
                replaceQuery(next);
              }}
              value={sort}
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </div>
        </div>
        {filterError ? (
          <p className="mt-3 text-sm text-destructive" role="alert">
            {filterError}
          </p>
        ) : null}
        {categoriesError ? (
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-destructive">
            <span role="alert">{categoriesError}</span>
            <Button
              onClick={onRetryCategories}
              type="button"
              variant="outline"
            >
              Retry categories
            </Button>
          </div>
        ) : null}
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border pt-4">
          <Button type="submit">
            <SlidersHorizontal aria-hidden="true" className="size-4" />
            Apply filters
          </Button>
          {hasFilters ? (
            <Button onClick={clearFilters} type="button" variant="ghost">
              <X aria-hidden="true" className="size-4" />
              Clear filters
            </Button>
          ) : null}
        </div>
      </form>

      <div
        aria-live="polite"
        className="mt-6 flex min-h-11 flex-wrap items-center justify-between gap-3"
      >
        <p className="text-sm text-muted-foreground">
          {catalog.data
            ? `${catalog.data.total} ${catalog.data.total === 1 ? "package" : "packages"} found`
            : "Catering packages"}
        </p>
        {catalog.data && catalog.data.totalPages > 0 ? (
          <p className="text-sm text-muted-foreground">
            Page {catalog.data.page} of {catalog.data.totalPages}
          </p>
        ) : null}
      </div>

      {/* Columns follow the container, since the dashboard sidebar narrows it. */}
      <div className="@container mt-4">
        {catalog.loading ? (
          <CardGridSkeleton
            columnsClassName="@xl:grid-cols-2 @4xl:grid-cols-3"
            count={6}
          />
        ) : catalog.error ? (
          <ErrorState
            description={catalog.error}
            onRetry={() => setCatalogAttempt((value) => value + 1)}
          />
        ) : catalog.data?.items.length ? (
          <>
            <div className="grid grid-cols-1 items-stretch gap-6 @xl:grid-cols-2 @4xl:grid-cols-3">
              {catalog.data.items.map((item) => (
                <PackageCard item={item} key={item.id} />
              ))}
            </div>
            {catalog.data.totalPages > 1 ? (
              <nav
                aria-label="Package pages"
                className="mt-8 flex items-center justify-center gap-3"
              >
                <Button
                  disabled={catalog.data.page <= 1}
                  onClick={() => changePage(catalog.data!.page - 1)}
                  variant="outline"
                >
                  Previous
                </Button>
                <span className="min-w-24 text-center text-sm text-muted-foreground">
                  Page {catalog.data.page} of {catalog.data.totalPages}
                </span>
                <Button
                  disabled={catalog.data.page >= catalog.data.totalPages}
                  onClick={() => changePage(catalog.data!.page + 1)}
                  variant="outline"
                >
                  Next
                </Button>
              </nav>
            ) : null}
          </>
        ) : (
          <EmptyState
            action={
              hasFilters
                ? { label: "Clear filters", onClick: clearFilters }
                : { label: "Contact us", href: "/contact" }
            }
            description={
              hasFilters
                ? "No packages match those filters. Try broadening your search or clearing the filters."
                : "There are no published packages available right now. Please check back later."
            }
            title={
              hasFilters ? "No matching packages" : "No packages available yet"
            }
          />
        )}
      </div>
    </div>
  );
}
