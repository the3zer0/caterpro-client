"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { motion } from "motion/react";
import {
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageOpen,
  Search,
  ShieldCheck,
  Tags,
  UserRound,
  UsersRound,
} from "lucide-react";
import { toast } from "@/components/ui-kit/motion-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { BrandLink } from "@/components/brand-link";
import { NotificationBell } from "@/components/notification-bell";
import { clearAuthToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

type DashboardRole = "customer" | "manager" | "admin";
type NavigationItem = Readonly<{
  label: string;
  href: string;
  icon: LucideIcon;
}>;

const navigationByRole: Record<DashboardRole, readonly NavigationItem[]> = {
  customer: [
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
    {
      label: "Explore packages",
      href: "/dashboard/customer/packages",
      icon: PackageOpen,
    },
    {
      label: "My bookings",
      href: "/dashboard/customer/bookings",
      icon: ClipboardList,
    },
    {
      label: "Payments",
      href: "/dashboard/customer/payments",
      icon: CreditCard,
    },
    { label: "Profile", href: "/dashboard/customer/profile", icon: UserRound },
  ],
  manager: [
    { label: "Overview", href: "/dashboard/manager", icon: LayoutDashboard },
    {
      label: "My packages",
      href: "/dashboard/manager/packages",
      icon: PackageOpen,
    },
    {
      label: "Booking requests",
      href: "/dashboard/manager/bookings",
      icon: ClipboardList,
    },
    { label: "Events", href: "/dashboard/manager/events", icon: CalendarDays },
    {
      label: "Payments",
      href: "/dashboard/manager/payments",
      icon: CreditCard,
    },
    { label: "Profile", href: "/dashboard/manager/profile", icon: UserRound },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Managers", href: "/dashboard/admin/managers", icon: UsersRound },
    { label: "Customers", href: "/dashboard/admin/customers", icon: UsersRound },
    { label: "Packages", href: "/dashboard/admin/packages", icon: PackageOpen },
    { label: "Bookings", href: "/dashboard/admin/bookings", icon: ClipboardList },
    { label: "Categories", href: "/dashboard/admin/categories", icon: Tags },
    {
      label: "Transactions",
      href: "/dashboard/admin/transactions",
      icon: CreditCard,
    },
    { label: "Profile", href: "/dashboard/admin/profile", icon: UserRound },
  ],
};

const dashboardPathByRole: Record<DashboardRole, string> = {
  customer: "/dashboard/customer",
  manager: "/dashboard/manager",
  admin: "/dashboard/admin",
};

function isDashboardRole(role: unknown): role is DashboardRole {
  return role === "customer" || role === "manager" || role === "admin";
}

function roleFromPath(pathname: string): DashboardRole | null {
  const role = pathname.split("/")[2];
  return isDashboardRole(role) ? role : null;
}

function isActivePath(pathname: string, href: string): boolean {
  // Overview links are the parent of every other page in the same workspace.
  const isOverview = href.split("/").length === 3;
  return pathname === href || (!isOverview && pathname.startsWith(`${href}/`));
}

function DashboardNavigation({
  role,
  pathname,
  onNavigate,
  mobile = false,
}: Readonly<{
  role: DashboardRole;
  pathname: string;
  onNavigate?: () => void;
  mobile?: boolean;
}>) {
  return (
    <nav
      aria-label={`${role} dashboard navigation`}
      className={cn("flex flex-col gap-1", mobile && "p-4")}
    >
      {navigationByRole[role].map(({ label, href, icon: Icon }) => {
        const active = isActivePath(pathname, href);
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative isolate inline-flex min-h-11 items-center gap-3 rounded-control px-3 text-sm font-medium transition-colors",
              active
                ? "text-on-dark"
                : "text-on-dark-muted hover:bg-on-dark/10 hover:text-on-dark",
            )}
            href={href}
            key={href}
            onClick={onNavigate}
          >
            {active ? (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 z-0 rounded-control bg-on-dark/15"
                layoutId={`dashboard-nav-active-${mobile ? "mobile" : "desktop"}`}
                transition={{ duration: 0.2, ease: "easeOut" }}
              />
            ) : null}
            <Icon aria-hidden="true" className="relative z-10 size-5 shrink-0" />
            <span className="relative z-10">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function AccessRequired() {
  return (
    <main
      className="flex min-h-[65vh] flex-col items-center justify-center px-5 text-center"
      id="main-content"
    >
      <ShieldCheck aria-hidden="true" className="size-10 text-accent" />
      <h1 className="mt-4 font-display text-3xl font-semibold">
        Sign in to open your workspace
      </h1>
      <p className="mt-2 max-w-lg text-muted-foreground">
        Your dashboard and navigation are based on the role in your signed-in
        account.
      </p>
      <Link
        className={cn(buttonVariants(), "mt-6")}
        href="/login"
      >
        Continue to login
      </Link>
    </main>
  );
}

function SessionCheckFailed({ onRetry }: Readonly<{ onRetry: () => void }>) {
  return (
    <main
      className="flex min-h-[65vh] flex-col items-center justify-center px-5 text-center"
      id="main-content"
    >
      <ShieldCheck aria-hidden="true" className="size-10 text-accent" />
      <h1 className="mt-4 font-display text-3xl font-semibold">
        We couldn’t check your account
      </h1>
      <p className="mt-2 max-w-lg text-muted-foreground" role="alert">
        You may still be signed in. Check your connection, wait a few seconds,
        and try again.
      </p>
      <Button className="mt-6" onClick={onRetry}>
        Try again
      </Button>
    </main>
  );
}

function DashboardAuthRequired({ children }: Readonly<{ children: ReactNode }>) {
  if (!process.env.NEXT_PUBLIC_APP_URL?.trim()) {
    return <AccessRequired />;
  }
  return <AuthenticatedDashboardShell>{children}</AuthenticatedDashboardShell>;
}

function ProfileMenu({
  role,
  name,
  image,
  signingOut,
  onSignOut,
}: Readonly<{
  role: DashboardRole;
  name: string;
  image?: string | null;
  signingOut: boolean;
  onSignOut: () => void;
}>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open profile menu"
        className="inline-flex min-h-11 items-center gap-2 rounded-control px-2 text-sm font-medium hover:bg-muted"
      >
        <Avatar className="size-9">
          {image ? <AvatarImage alt="" src={image} /> : null}
          <AvatarFallback>
            <UserRound aria-hidden="true" className="size-4" />
          </AvatarFallback>
        </Avatar>
        <span className="hidden max-w-36 truncate lg:block">{name}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {/* Base UI throws when a group label is rendered outside a group. */}
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate">{name}</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          render={
            <Link href={`${dashboardPathByRole[role]}/profile`}>
              <UserRound aria-hidden="true" />
              <span>Profile</span>
            </Link>
          }
        />
        <DropdownMenuItem
          render={
            <Link href={dashboardPathByRole[role]}>
              <ChartNoAxesCombined aria-hidden="true" />
              <span>Dashboard overview</span>
            </Link>
          }
        />
        <DropdownMenuItem disabled={signingOut} onClick={onSignOut}>
          <LogOut aria-hidden="true" />
          {signingOut ? "Signing out…" : "Logout"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function AuthenticatedDashboardShell({
  children,
}: Readonly<{ children: ReactNode }>) {
  const pathname = usePathname();
  const router = useRouter();
  const { data, error, isPending, refetch } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [search, setSearch] = useState("");
  const user = data?.user;
  const rawRole = user && "role" in user ? user.role : null;
  const role = isDashboardRole(rawRole) ? rawRole : null;
  const routeRole = roleFromPath(pathname);
  const roleLabel = role
    ? role[0].toUpperCase() + role.slice(1)
    : "Account";

  useEffect(() => {
    if (role && role !== routeRole) {
      router.replace(dashboardPathByRole[role]);
    }
  }, [role, routeRole, router]);

  async function signOut() {
    setSigningOut(true);
    try {
      const { error } = await authClient.signOut();
      clearAuthToken();
      if (error) {
        toast.error(error.message || "Unable to sign out.");
        return;
      }
      toast.success("You’re signed out.");
      router.replace("/");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to sign out.",
      );
    } finally {
      setSigningOut(false);
    }
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!role || !search.trim()) return;
    const destination =
      role === "customer"
        ? "/dashboard/customer/packages"
        : role === "manager"
          ? "/dashboard/manager/packages"
          : "/dashboard/admin/customers";
    router.push(`${destination}?q=${encodeURIComponent(search.trim())}`);
  }

  if (isPending) {
    return (
      <main
        aria-label="Loading workspace"
        className="min-h-[65vh] animate-pulse bg-muted/30"
        id="main-content"
        role="status"
      />
    );
  }

  // A failed check is not the same as being signed out.
  if (!role && error) {
    return <SessionCheckFailed onRetry={() => void refetch()} />;
  }

  if (!role) {
    return <AccessRequired />;
  }

  if (routeRole !== role) {
    return (
      <main
        aria-label="Opening your workspace"
        className="min-h-[65vh] animate-pulse bg-muted/30"
        id="main-content"
        role="status"
      />
    );
  }

  const name = user?.name?.trim() || `${roleLabel} account`;
  const image = user && "image" in user ? user.image : null;

  return (
    <div className="flex min-h-[calc(100vh-1rem)] flex-1 bg-background">
      <aside className="hidden w-64 shrink-0 flex-col bg-surface-dark px-4 py-6 md:flex">
        <BrandLink footer />
        <p className="mb-3 mt-10 px-3 text-xs font-semibold tracking-[0.14em] text-on-dark-muted uppercase">
          {roleLabel} workspace
        </p>
        <DashboardNavigation pathname={pathname} role={role} />
        <div className="mt-auto border-t border-on-dark/15 px-3 pt-5 text-sm text-on-dark-muted">
          <p className="truncate font-medium text-on-dark">{name}</p>
          <p className="mt-1">CaterPro workspace</p>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-16 items-center gap-2 border-b border-border bg-background/95 px-3 backdrop-blur sm:gap-4 sm:px-6 lg:px-8">
          <Sheet onOpenChange={setMenuOpen} open={menuOpen}>
            <SheetTrigger
              aria-label="Open dashboard navigation"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-control border border-border-strong md:hidden"
            >
              <Menu aria-hidden="true" className="size-5" />
            </SheetTrigger>
            <SheetContent
              aria-describedby={undefined}
              className="w-[min(88vw,20rem)] bg-surface-dark p-0 text-on-dark"
              side="left"
            >
              <SheetHeader className="border-b border-on-dark/15 p-5">
                <SheetTitle className="sr-only">
                  {roleLabel} dashboard navigation
                </SheetTitle>
                <BrandLink footer />
              </SheetHeader>
              <p className="px-5 pb-2 pt-6 text-xs font-semibold tracking-[0.14em] text-on-dark-muted uppercase">
                {roleLabel} workspace
              </p>
              <DashboardNavigation
                mobile
                onNavigate={() => setMenuOpen(false)}
                pathname={pathname}
                role={role}
              />
            </SheetContent>
          </Sheet>
          <form
            className="relative min-w-0 flex-1"
            onSubmit={submitSearch}
            role="search"
          >
            <Search
              aria-hidden="true"
              className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              aria-label="Search"
              className="h-11 w-full rounded-control border border-input bg-card py-2 pr-3 pl-10 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
              onChange={(event) => setSearch(event.target.value)}
              placeholder={
                role === "customer"
                  ? "Search catering packages"
                  : role === "manager"
                    ? "Search my packages"
                    : "Search customers"
              }
              value={search}
            />
          </form>
          <NotificationBell role={role} />
          <ProfileMenu
            image={image}
            name={name}
            onSignOut={() => void signOut()}
            role={role}
            signingOut={signingOut}
          />
        </header>
        <main
          className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-10"
          id="main-content"
        >
          {children}
        </main>
      </div>
    </div>
  );
}

export function DashboardShell({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <DashboardAuthRequired>{children}</DashboardAuthRequired>;
}
