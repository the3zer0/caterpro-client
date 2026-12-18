"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import {
  ChevronDown,
  Menu as MenuIcon,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLink } from "@/components/brand-link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/packages" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

type DashboardRole = "admin" | "manager" | "customer";

type SessionUser = {
  name: string;
  image?: string | null;
  role?: unknown;
};

type AuthSessionState = {
  pending: boolean;
  signingOut: boolean;
  user: SessionUser | null;
  signOut: () => void;
};

const AuthSessionContext = createContext<AuthSessionState>({
  pending: false,
  signingOut: false,
  user: null,
  signOut: () => {},
});

function AuthSessionProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const { data, isPending } = authClient.useSession();
  const user = data?.user
    ? {
        name: data.user.name,
        image: data.user.image,
        role: "role" in data.user ? data.user.role : undefined,
      }
    : null;

  async function handleSignOut() {
    setSigningOut(true);

    try {
      const { error } = await authClient.signOut();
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

  return (
    <AuthSessionContext.Provider
      value={{
        pending: isPending,
        signingOut,
        user,
        signOut: () => void handleSignOut(),
      }}
    >
      {children}
    </AuthSessionContext.Provider>
  );
}

function isDashboardRole(role: unknown): role is DashboardRole {
  return role === "admin" || role === "manager" || role === "customer";
}

function dashboardPath(user: unknown): string {
  if (typeof user !== "object" || user === null || !("role" in user)) {
    return "/unauthorized";
  }

  const role = user.role;
  const dashboardByRole: Record<DashboardRole, string> = {
    admin: "/dashboard/admin",
    manager: "/dashboard/manager",
    customer: "/dashboard/customer",
  };

  return isDashboardRole(role)
    ? dashboardByRole[role]
    : "/unauthorized";
}

function isActivePath(pathname: string, href: string): boolean {
  return href === "/"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

function NavigationLink({
  href,
  label,
  active,
  onClick,
}: Readonly<{
  href: string;
  label: string;
  active: boolean;
  onClick?: () => void;
}>) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex min-h-11 items-center rounded-control px-3 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
        active
          ? "text-primary underline decoration-2 underline-offset-8"
          : "text-muted-foreground",
      )}
      href={href}
      onClick={onClick}
    >
      {label}
    </Link>
  );
}

function AccountActions() {
  const { pending, signingOut, user, signOut } =
    useContext(AuthSessionContext);

  if (pending) {
    return (
      <div
        aria-hidden="true"
        className="h-11 w-36 rounded-control bg-muted"
      />
    );
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          className={cn(buttonVariants({ variant: "outline" }), "px-4")}
          href="/login"
        >
          Login
        </Link>
        <Link
          className={cn(buttonVariants({ variant: "default" }), "px-4")}
          href="/register"
        >
          Register
        </Link>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open account menu"
        className="inline-flex min-h-11 items-center gap-2 rounded-control px-2 text-sm font-medium text-foreground hover:bg-muted"
      >
        <Avatar className="size-9">
          {user.image ? <AvatarImage alt="" src={user.image} /> : null}
          <AvatarFallback>
            <UserRound aria-hidden="true" className="size-4" />
          </AvatarFallback>
        </Avatar>
        <span className="max-w-32 truncate">{user.name}</span>
        <ChevronDown aria-hidden="true" className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem
          render={
            <Link href={dashboardPath(user)}>
              <span>Dashboard</span>
            </Link>
          }
        />
        <DropdownMenuItem
          disabled={signingOut}
          onClick={signOut}
        >
          {signingOut ? "Signing out…" : "Logout"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SiteNavbar() {
  const authConfigured = Boolean(process.env.NEXT_PUBLIC_APP_URL);

  return authConfigured ? (
    <AuthSessionProvider>
      <SiteNavbarContent />
    </AuthSessionProvider>
  ) : (
    <SiteNavbarContent />
  );
}

function SiteNavbarContent() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pending, signingOut, user, signOut } =
    useContext(AuthSessionContext);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex min-h-18 w-full max-w-[1200px] items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
        <BrandLink />

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {navigation.map((item) => (
            <NavigationLink
              active={isActivePath(pathname, item.href)}
              href={item.href}
              key={item.href}
              label={item.label}
            />
          ))}
        </nav>

        <div className="hidden items-center justify-end md:flex">
          <AccountActions />
        </div>

        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger
            aria-label="Open navigation menu"
            className="inline-flex size-11 items-center justify-center rounded-control border border-border-strong text-foreground hover:bg-muted md:hidden"
          >
            <MenuIcon aria-hidden="true" className="size-5" />
          </SheetTrigger>
          <SheetContent
            aria-describedby={undefined}
            className="w-[min(88vw,24rem)] gap-0 bg-background p-0"
            side="right"
          >
            <SheetHeader className="border-b border-border p-5">
              <SheetTitle className="sr-only">CaterPro navigation</SheetTitle>
              <BrandLink />
            </SheetHeader>
            <nav
              aria-label="Mobile navigation"
              className="flex flex-col gap-1 p-4"
            >
              {navigation.map((item) => (
                <NavigationLink
                  active={isActivePath(pathname, item.href)}
                  href={item.href}
                  key={item.href}
                  label={item.label}
                  onClick={() => setMenuOpen(false)}
                />
              ))}
            </nav>
            <div className="mt-auto border-t border-border p-4">
              <div className="flex flex-col gap-2">
                {pending ? (
                  <div
                    aria-label="Loading account"
                    className="h-24 rounded-control bg-muted"
                    role="status"
                  />
                ) : user ? (
                  <>
                    <Link
                      className={cn(
                        buttonVariants({ variant: "outline" }),
                        "w-full justify-start",
                      )}
                      href={dashboardPath(user)}
                      onClick={() => setMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <Button
                      className="w-full justify-start"
                      disabled={signingOut}
                      onClick={() => {
                        signOut();
                        setMenuOpen(false);
                      }}
                      variant="ghost"
                    >
                      {signingOut ? "Signing out…" : "Logout"}
                    </Button>
                  </>
                ) : (
                  <>
                    <Link
                      className={cn(
                        buttonVariants({ variant: "outline" }),
                        "w-full",
                      )}
                      href="/login"
                      onClick={() => setMenuOpen(false)}
                    >
                      Login
                    </Link>
                    <Link
                      className={cn(
                        buttonVariants({ variant: "default" }),
                        "w-full",
                      )}
                      href="/register"
                      onClick={() => setMenuOpen(false)}
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
