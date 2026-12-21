"use client";

import { useState, type FormEvent } from "react";
import { Eye, LoaderCircle, Search, UserRound, UserRoundPlus } from "lucide-react";
import { toast } from "@/components/ui-kit/motion-toast";
import { z } from "zod";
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
import { StatusBadge } from "@/components/ui-kit/status-badge";
import {
  adminUserDetailsSchema,
  adminUserPageSchema,
  type AdminUser,
} from "@/lib/admin-types";
import { ApiError, apiFetch } from "@/lib/api";
import { bookingDisplayStatus } from "@/lib/booking-types";
import { useApiResource } from "@/lib/use-api-resource";

type UserRole = "customer" | "manager";

function queryString(params: Record<string, string>) {
  const search = new URLSearchParams(params);
  return search.toString();
}

function UserDetails({ role, id, onClose }: Readonly<{
  role: UserRole;
  id: string;
  onClose: () => void;
}>) {
  const endpoint = `/api/admin/${role === "manager" ? "managers" : "customers"}/${encodeURIComponent(id)}`;
  const resource = useApiResource(endpoint, adminUserDetailsSchema);
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Account details</DialogTitle>
          <DialogDescription>Private account information visible to administrators.</DialogDescription>
        </DialogHeader>
        {resource.loading ? <LoadingSkeletons variant="card-grid" count={2} /> : null}
        {resource.error ? (
          <ErrorState description={resource.error} onRetry={resource.reload} />
        ) : null}
        {resource.data ? (
          <div className="space-y-5">
            <section className="rounded-control bg-muted/40 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{resource.data.user.name || "Unnamed account"}</h3>
                  <p className="mt-1 break-all text-sm text-muted-foreground">{resource.data.user.email}</p>
                  {role === "manager" && resource.data.user.businessName ? (
                    <p className="mt-2 text-sm">{resource.data.user.businessName}</p>
                  ) : null}
                </div>
                <StatusBadge status={resource.data.user.isActive ? "Available" : "Unavailable"} />
              </div>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div><dt className="text-muted-foreground">Phone</dt><dd>{resource.data.user.phone || "Not provided"}</dd></div>
                <div><dt className="text-muted-foreground">City</dt><dd>{resource.data.user.city || "Not provided"}</dd></div>
                <div className="sm:col-span-2"><dt className="text-muted-foreground">Address</dt><dd>{resource.data.user.address || "Not provided"}</dd></div>
              </dl>
            </section>
            {role === "manager" ? (
              <section>
                <h3 className="font-display text-lg font-semibold">Packages ({resource.data.packages.length})</h3>
                {resource.data.packages.length ? (
                  <ul className="mt-2 divide-y divide-border rounded-control border border-border">
                    {resource.data.packages.map((item) => (
                      <li className="flex items-center justify-between gap-3 px-3 py-3" key={item.id}>
                        <span className="font-medium">{item.name}</span>
                        <StatusBadge status={item.status === "archived" ? "Archived" : item.status === "hidden" ? "Hidden" : "Published"} />
                      </li>
                    ))}
                  </ul>
                ) : <p className="mt-2 text-sm text-muted-foreground">No packages found.</p>}
              </section>
            ) : null}
            <section>
              <h3 className="font-display text-lg font-semibold">Recent bookings ({resource.data.bookings.length})</h3>
              {resource.data.bookings.length ? (
                <ul className="mt-2 divide-y divide-border rounded-control border border-border">
                  {resource.data.bookings.map((item) => (
                    <li className="flex flex-wrap items-center justify-between gap-2 px-3 py-3" key={item.id}>
                      <span className="font-medium">{item.packageSnapshot.name} · {item.eventDate}</span>
                      <StatusBadge status={bookingDisplayStatus(item)} />
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-2 text-sm text-muted-foreground">No bookings found.</p>}
            </section>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function UserCard({
  user,
  onOpen,
  onActiveChange,
  onRoleChange,
  updating,
}: Readonly<{
  user: AdminUser;
  onOpen: () => void;
  onActiveChange: () => void;
  onRoleChange?: (role: AdminUser["role"]) => void;
  updating: boolean;
}>) {
  return (
    <article className="rounded-card border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold">{user.name || "Unnamed account"}</h3>
          <p className="mt-1 break-all text-sm text-muted-foreground">{user.email}</p>
          {user.businessName ? <p className="mt-1 text-sm">{user.businessName}</p> : null}
        </div>
        <StatusBadge status={user.isActive ? "Available" : "Unavailable"} />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {onRoleChange ? (
          <label className="grid gap-1 text-xs font-medium">
            Role
            <select
              aria-label={`Change role for ${user.email}`}
              className="h-11 rounded-control border border-input bg-background px-3 text-sm"
              disabled={updating}
              onChange={(event) => onRoleChange(event.target.value as AdminUser["role"])}
              value={user.role}
            >
              <option value="customer">Customer</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </label>
        ) : <span className="text-sm text-muted-foreground">Manager</span>}
        <div className="flex gap-2">
          <Button onClick={onOpen} size="sm" variant="outline"><Eye aria-hidden="true" className="size-4" />Details</Button>
          <Button disabled={updating} onClick={onActiveChange} size="sm" variant={user.isActive ? "outline" : "default"}>
            {updating ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : null}
            {user.isActive ? "Deactivate" : "Activate"}
          </Button>
        </div>
      </div>
    </article>
  );
}

export function AdminUsersClient({
  role,
  initialQuery = "",
}: Readonly<{ role: UserRole; initialQuery?: string }>) {
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery.trim());
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmUser, setConfirmUser] = useState<AdminUser | null>(null);
  const [email, setEmail] = useState("");
  const [authorizing, setAuthorizing] = useState(false);
  const endpoint = `/api/admin/${role === "manager" ? "managers" : "customers"}?${queryString({ page: String(page), limit: "20", ...(query ? { q: query } : {}) })}`;
  const resource = useApiResource(endpoint, adminUserPageSchema);
  const isManager = role === "manager";

  async function setActive(user: AdminUser) {
    setUpdatingId(user.id);
    try {
      await apiFetch(`/api/admin/users/${encodeURIComponent(user.id)}/active`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      toast.success(user.isActive ? "Account deactivated." : "Account activated.");
      resource.reload();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Account status could not be updated.");
    } finally {
      setUpdatingId(null);
      setConfirmUser(null);
    }
  }

  async function setRole(user: AdminUser, nextRole: AdminUser["role"]) {
    if (user.role === nextRole) return;
    setUpdatingId(user.id);
    try {
      await apiFetch(`/api/admin/users/${encodeURIComponent(user.id)}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: nextRole }),
      });
      toast.success(`Account role changed to ${nextRole}.`);
      resource.reload();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Account role could not be updated.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function authorizeManager(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = z.string().email("Enter a valid email address.").max(254).safeParse(email.trim());
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Enter a valid email address.");
      return;
    }
    setAuthorizing(true);
    try {
      await apiFetch("/api/admin/managers", {
        method: "POST",
        body: JSON.stringify({ email: parsed.data }),
      });
      toast.success("Registered account authorized as a manager.");
      setEmail("");
      resource.reload();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Manager authorization failed.");
    } finally {
      setAuthorizing(false);
    }
  }

  return (
    <div className="space-y-7">
      <PageHeader
        description={isManager
          ? "Authorize registered users, review their business activity, and manage account access."
          : "Search customer accounts, review their booking history, and manage their roles and access."}
        title={isManager ? "Managers" : "Customers"}
      />
      {isManager ? (
        <form className="grid gap-3 rounded-card border border-border bg-card p-4 sm:grid-cols-[minmax(12rem,1fr)_auto]" onSubmit={(event) => void authorizeManager(event)}>
          <label className="grid gap-1.5 text-sm font-medium" htmlFor="manager-email">
            Authorize registered account by email
            <input
              autoComplete="email"
              className="h-11 rounded-control border border-input bg-background px-3 font-normal"
              id="manager-email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              type="email"
              value={email}
            />
            <span className="font-normal text-muted-foreground">The user must first register through CaterPro. This does not create an account or password.</span>
          </label>
          <Button className="self-end" disabled={authorizing} type="submit">
            {authorizing ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <UserRoundPlus aria-hidden="true" className="size-4" />}
            Authorize manager
          </Button>
        </form>
      ) : null}
      <form className="flex flex-wrap gap-3" onSubmit={(event) => {
        event.preventDefault();
        setQuery(queryInput.trim());
        setPage(1);
      }}>
        <label className="relative min-w-0 flex-1 sm:max-w-lg">
          <span className="sr-only">Search by name or email</span>
          <Search aria-hidden="true" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            className="h-11 w-full rounded-control border border-input bg-card pr-3 pl-10"
            onChange={(event) => setQueryInput(event.target.value)}
            placeholder="Search by name or email"
            value={queryInput}
          />
        </label>
        <Button type="submit" variant="outline">Search</Button>
      </form>

      {resource.loading && !resource.data ? <LoadingSkeletons variant="table" count={5} columns={4} /> : null}
      {resource.error && !resource.data ? <ErrorState description={resource.error} onRetry={resource.reload} /> : null}
      {resource.data ? (
        <>
          <p className="text-sm text-muted-foreground">{resource.data.total} {isManager ? "managers" : "customers"} found</p>
          {resource.data.items.length === 0 ? (
            <EmptyState
              action={{ label: "Clear search", onClick: () => { setQuery(""); setQueryInput(""); setPage(1); } }}
              description={isManager ? "No managers match the search. Authorize a registered account above." : "No customer accounts match the current search."}
              icon={UserRound}
              title={isManager ? "No managers found" : "No customers found"}
            />
          ) : (
            <>
              <div className="hidden overflow-x-auto rounded-card border border-border bg-card sm:block">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-muted"><tr>
                    <th className="h-12 px-4" scope="col">Name / business</th>
                    <th className="h-12 px-4" scope="col">Email</th>
                    <th className="h-12 px-4" scope="col">Role</th>
                    <th className="h-12 px-4" scope="col">Account</th>
                    <th className="h-12 px-4 text-right" scope="col">Actions</th>
                  </tr></thead>
                  <tbody className="divide-y divide-border">
                    {resource.data.items.map((user) => (
                      <tr key={user.id}>
                        <td className="px-4 py-3 font-medium">{user.businessName || user.name || "Unnamed account"}</td>
                        <td className="px-4 py-3">{user.email}</td>
                        <td className="px-4 py-3">
                          {isManager ? "Manager" : (
                            <select
                              aria-label={`Change role for ${user.email}`}
                              className="h-10 rounded-control border border-input bg-background px-2"
                              disabled={updatingId === user.id}
                              onChange={(event) => void setRole(user, event.target.value as AdminUser["role"])}
                              value={user.role}
                            >
                              <option value="customer">Customer</option>
                              <option value="manager">Manager</option>
                              <option value="admin">Admin</option>
                            </select>
                          )}
                        </td>
                        <td className="px-4 py-3"><StatusBadge status={user.isActive ? "Available" : "Unavailable"} /></td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <Button onClick={() => setSelectedId(user.id)} size="sm" variant="outline"><Eye aria-hidden="true" className="size-4" />Details</Button>
                            <Button disabled={updatingId === user.id} onClick={() => user.isActive ? setConfirmUser(user) : void setActive(user)} size="sm" variant={user.isActive ? "outline" : "default"}>
                              {user.isActive ? "Deactivate" : "Activate"}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="space-y-3 sm:hidden">
                {resource.data.items.map((user) => (
                  <UserCard
                    key={user.id}
                    onActiveChange={() => user.isActive ? setConfirmUser(user) : void setActive(user)}
                    onOpen={() => setSelectedId(user.id)}
                    onRoleChange={isManager ? undefined : (nextRole) => void setRole(user, nextRole)}
                    updating={updatingId === user.id}
                    user={user}
                  />
                ))}
              </div>
              <nav aria-label={`${isManager ? "Manager" : "Customer"} pages`} className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">Page {resource.data.page} of {Math.max(resource.data.totalPages, 1)}</p>
                <div className="flex gap-2">
                  <Button disabled={resource.data.page <= 1 || resource.loading} onClick={() => setPage((value) => value - 1)} variant="outline">Previous</Button>
                  <Button disabled={resource.data.page >= resource.data.totalPages || resource.loading} onClick={() => setPage((value) => value + 1)} variant="outline">Next</Button>
                </div>
              </nav>
            </>
          )}
        </>
      ) : null}
      {selectedId ? <UserDetails id={selectedId} onClose={() => setSelectedId(null)} role={role} /> : null}
      <ConfirmDialog
        cancelLabel="Keep active"
        confirmLabel="Deactivate account"
        description={`Deactivating ${confirmUser?.email ?? "this account"} will block future sign-ins.`}
        destructive
        onConfirm={() => { if (confirmUser) void setActive(confirmUser); }}
        onOpenChange={(open) => { if (!open) setConfirmUser(null); }}
        open={confirmUser !== null}
        title="Deactivate this account?"
        pending={updatingId === confirmUser?.id}
      />
    </div>
  );
}
