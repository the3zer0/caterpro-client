"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "@/components/ui-kit/motion-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { clearAuthToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const emailSchema = z.string().trim().email("Enter a valid email address.");
const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters.")
  .regex(/[A-Z]/, "Include an uppercase letter.")
  .regex(/[a-z]/, "Include a lowercase letter.")
  .regex(/\d/, "Include a number.");

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password."),
});

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name."),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

type AuthFormProps = Readonly<{
  mode: "login" | "register";
  callbackURL?: string;
}>;

const dashboardForRole = (role: unknown) =>
  role === "admin"
    ? "/dashboard/admin"
    : role === "manager"
      ? "/dashboard/manager"
      : "/dashboard/customer";

function sessionRole(user: unknown) {
  return typeof user === "object" && user !== null && "role" in user
    ? user.role
    : undefined;
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24">
      <path
        d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.88c2.27-2.09 3.57-5.17 3.57-8.64Z"
        fill="#4285F4"
      />
      <path
        d="M12 24c3.24 0 5.96-1.08 7.95-2.93l-3.88-3c-1.08.72-2.46 1.15-4.07 1.15-3.13 0-5.79-2.11-6.74-4.95H1.25v3.09A12 12 0 0 0 12 24Z"
        fill="#34A853"
      />
      <path
        d="M5.26 14.27a7.2 7.2 0 0 1 0-4.54V6.64H1.25a12 12 0 0 0 0 10.72l4.01-3.09Z"
        fill="#FBBC05"
      />
      <path
        d="M12 4.78c1.76 0 3.34.6 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.25 6.64l4.01 3.09C6.21 6.89 8.87 4.78 12 4.78Z"
        fill="#EA4335"
      />
    </svg>
  );
}

function safeCallbackURL(callbackURL: string | undefined, fallback: string) {
  if (!callbackURL) {
    return fallback;
  }
  try {
    const url = new URL(callbackURL, window.location.origin);
    return url.origin === window.location.origin
      ? `${url.pathname}${url.search}${url.hash}`
      : fallback;
  } catch (error) {
    if (error instanceof TypeError) {
      return fallback;
    }
    throw error;
  }
}

function GoogleSignIn({
  callbackURL,
  disabled,
}: Readonly<{ callbackURL: string; disabled: boolean }>) {
  async function signInWithGoogle() {
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL,
      });
      if (error) {
        toast.error(error.message || "Unable to sign in with Google.");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to sign in with Google.",
      );
    }
  }

  return (
    <Button
      className="w-full"
      disabled={disabled}
      onClick={() => void signInWithGoogle()}
      type="button"
      variant="outline"
    >
      <GoogleMark />
      Continue with Google
    </Button>
  );
}

function FormFooter({ mode }: Readonly<{ mode: "login" | "register" }>) {
  return (
    <p className="text-center text-sm text-muted-foreground">
      {mode === "login" ? "New to CaterPro?" : "Already have an account?"}{" "}
      <Link
        className="font-semibold text-primary underline-offset-4 hover:underline"
        href={mode === "login" ? "/register" : "/login"}
      >
        {mode === "login" ? "Create an account" : "Sign in"}
      </Link>
    </p>
  );
}

function LoginForm({ callbackURL }: Readonly<{ callbackURL?: string }>) {
  const router = useRouter();
  const callback = safeCallbackURL(callbackURL, "/dashboard/customer");
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function submit(values: z.infer<typeof loginSchema>) {
    try {
      const { error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
        callbackURL: callback,
      });
      if (error) {
        toast.error(error.message || "Unable to sign in.");
        return;
      }

      clearAuthToken();
      const { data: session } = await authClient.getSession();
      toast.success("You’re signed in.");
      router.replace(
        callback === "/dashboard/customer"
          ? dashboardForRole(sessionRole(session?.user))
          : callback,
      );
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to sign in.");
    }
  }

  const errors = form.formState.errors;

  return (
    <div className="space-y-5">
      <form className="space-y-4" onSubmit={form.handleSubmit(submit)}>
        <div className="space-y-2">
          <Label htmlFor="login-email">Email</Label>
          <Input
            autoComplete="email"
            id="login-email"
            type="email"
            {...form.register("email")}
          />
          {errors.email ? (
            <p className="text-sm text-destructive">{errors.email.message}</p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="login-password">Password</Label>
          <Input
            autoComplete="current-password"
            id="login-password"
            type="password"
            {...form.register("password")}
          />
          {errors.password ? (
            <p className="text-sm text-destructive">
              {errors.password.message}
            </p>
          ) : null}
        </div>
        <Button
          className="w-full"
          disabled={form.formState.isSubmitting}
          type="submit"
        >
          {form.formState.isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      <GoogleSignIn callbackURL={callback} disabled={form.formState.isSubmitting} />
      <FormFooter mode="login" />
    </div>
  );
}

function RegisterForm({ callbackURL }: Readonly<{ callbackURL?: string }>) {
  const router = useRouter();
  const callback = safeCallbackURL(callbackURL, "/dashboard/customer");
  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function submit(values: z.infer<typeof registerSchema>) {
    try {
      const { error } = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
        callbackURL: callback,
      });
      if (error) {
        toast.error(error.message || "Unable to create your account.");
        return;
      }

      clearAuthToken();
      toast.success("Your customer account is ready.");
      router.replace(callback);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to create your account.",
      );
    }
  }

  const errors = form.formState.errors;

  return (
    <div className="space-y-5">
      <form className="space-y-4" onSubmit={form.handleSubmit(submit)}>
        <div className="space-y-2">
          <Label htmlFor="register-name">Name</Label>
          <Input
            autoComplete="name"
            id="register-name"
            {...form.register("name")}
          />
          {errors.name ? (
            <p className="text-sm text-destructive">{errors.name.message}</p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-email">Email</Label>
          <Input
            autoComplete="email"
            id="register-email"
            type="email"
            {...form.register("email")}
          />
          {errors.email ? (
            <p className="text-sm text-destructive">{errors.email.message}</p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-password">Password</Label>
          <Input
            autoComplete="new-password"
            id="register-password"
            type="password"
            {...form.register("password")}
          />
          {errors.password ? (
            <p className="text-sm text-destructive">
              {errors.password.message}
            </p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-confirm-password">Confirm password</Label>
          <Input
            autoComplete="new-password"
            id="register-confirm-password"
            type="password"
            {...form.register("confirmPassword")}
          />
          {errors.confirmPassword ? (
            <p className="text-sm text-destructive">
              {errors.confirmPassword.message}
            </p>
          ) : null}
        </div>
        <Button
          className="w-full"
          disabled={form.formState.isSubmitting}
          type="submit"
        >
          {form.formState.isSubmitting ? "Creating account…" : "Create account"}
        </Button>
      </form>
      <GoogleSignIn callbackURL={callback} disabled={form.formState.isSubmitting} />
      <FormFooter mode="register" />
    </div>
  );
}

export function AuthForm({ mode, callbackURL }: AuthFormProps) {
  return mode === "login" ? (
    <LoginForm callbackURL={callbackURL} />
  ) : (
    <RegisterForm callbackURL={callbackURL} />
  );
}
