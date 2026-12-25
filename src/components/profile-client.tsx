"use client";

import { z } from "zod";
import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, Save, UserRound } from "lucide-react";
import { toast } from "@/components/ui-kit/motion-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui-kit/error-state";
import { LoadingSkeletons } from "@/components/ui-kit/loading-skeletons";
import { PageHeader } from "@/components/ui-kit/page-header";
import { ApiError, apiFetch } from "@/lib/api";
import { parseApiEnvelope } from "@/lib/public-api";

const profileSchema = z
  .object({
    id: z.string().min(1),
    name: z.string(),
    email: z.string().email(),
    role: z.enum(["customer", "manager", "admin"]),
    image: z.string(),
    phone: z.string(),
    address: z.string(),
    city: z.string(),
    businessName: z.string().optional(),
    businessDescription: z.string().optional(),
    businessImage: z.string().optional(),
  })
  .strict();

const profilePatchSchema = z
  .object({
    name: z.string().trim().min(2, "Enter at least 2 characters.").max(100),
    image: z.string().url("Enter a valid image URL.").or(z.literal("")),
    phone: z.string().trim().max(30),
    address: z.string().trim().max(500),
    city: z.string().trim().max(80),
    businessName: z.string().trim().max(120).optional(),
    businessDescription: z.string().trim().max(2000).optional(),
    businessImage: z.string().url("Enter a valid image URL.").or(z.literal("")).optional(),
  })
  .strict();

type Profile = z.infer<typeof profileSchema>;
type ProfileFields = z.infer<typeof profilePatchSchema>;
type Role = "customer" | "manager" | "admin";

const emptyFields: ProfileFields = {
  name: "",
  image: "",
  phone: "",
  address: "",
  city: "",
  businessName: "",
  businessDescription: "",
  businessImage: "",
};

function profileFields(profile: Profile): ProfileFields {
  return {
    name: profile.name,
    image: profile.image,
    phone: profile.phone,
    address: profile.address,
    city: profile.city,
    ...(profile.role === "manager"
      ? {
          businessName: profile.businessName ?? "",
          businessDescription: profile.businessDescription ?? "",
          businessImage: profile.businessImage ?? "",
        }
      : {}),
  };
}

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  error,
  multiline = false,
}: Readonly<{
  label: string;
  name: keyof ProfileFields;
  value: string;
  onChange: (name: keyof ProfileFields, value: string) => void;
  type?: string;
  required?: boolean;
  error?: string;
  multiline?: boolean;
}>) {
  const id = `profile-${name}`;
  const common =
    "min-h-11 w-full rounded-control border border-input bg-background px-3 py-2 outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40";
  return (
    <div className="grid content-start gap-1.5">
      <label className="text-sm font-medium" htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${common} min-h-28 resize-y`}
          id={id}
          onChange={(event) => onChange(name, event.target.value)}
          required={required}
          value={value}
        />
      ) : (
        <input
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={common}
          id={id}
          onChange={(event) => onChange(name, event.target.value)}
          required={required}
          type={type}
          value={value}
        />
      )}
      {error ? <p className="text-sm text-destructive" id={`${id}-error`}>{error}</p> : null}
    </div>
  );
}

export function ProfileClient({ role }: Readonly<{ role: Role }>) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [fields, setFields] = useState<ProfileFields>(emptyFields);
  const [errors, setErrors] = useState<Partial<Record<keyof ProfileFields, string>>>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void apiFetch<unknown>("/api/me", { signal: controller.signal })
      .then((payload) => parseApiEnvelope(payload, profileSchema))
      .then((data) => {
        if (data.role !== role) throw new Error("The returned profile role did not match this workspace.");
        setProfile(data);
        setFields(profileFields(data));
        setLoadError(null);
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setLoadError(
          error instanceof ApiError
            ? error.message
            : error instanceof Error
              ? error.message
              : "Your profile could not be loaded.",
        );
        setLoading(false);
      });
    return () => controller.abort();
  }, [attempt, role]);

  function updateField(name: keyof ProfileFields, value: string) {
    setFields((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = profilePatchSchema.safeParse(fields);
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof ProfileFields, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && key in fields) {
          nextErrors[key as keyof ProfileFields] ??= issue.message;
        }
      }
      setErrors(nextErrors);
      toast.error("Check the highlighted profile fields.");
      return;
    }

    setSaving(true);
    try {
      const requestBody =
        role === "manager"
          ? parsed.data
          : {
              name: parsed.data.name,
              image: parsed.data.image,
              phone: parsed.data.phone,
              address: parsed.data.address,
              city: parsed.data.city,
            };
      const payload = await apiFetch<unknown>("/api/me", {
        method: "PATCH",
        body: JSON.stringify(requestBody),
      });
      const updated = parseApiEnvelope(payload, profileSchema);
      if (updated.role !== role) {
        throw new Error("The server returned a profile for another workspace.");
      }
      setProfile(updated);
      setFields(profileFields(updated));
      setErrors({});
      toast.success("Profile updated.");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Your profile could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingSkeletons variant="card-grid" count={3} />;
  if (loadError || !profile) {
    return (
      <ErrorState
        description={loadError ?? "Your profile is unavailable."}
        onRetry={() => {
          setLoading(true);
          setAttempt((value) => value + 1);
        }}
      />
    );
  }

  return (
    <div className="space-y-7">
      <PageHeader
        description={
          role === "manager"
            ? "Keep your personal contact details and catering business information current."
            : "Manage your contact details and profile image."
        }
        title="Profile"
      />
      <form className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]" onSubmit={(event) => void saveProfile(event)}>
        <div className="space-y-6 rounded-card border border-border bg-card p-5 sm:p-7">
          <section aria-labelledby="personal-profile-heading">
            <h2 className="font-display text-xl font-semibold" id="personal-profile-heading">Personal information</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field error={errors.name} label="Full name" name="name" onChange={updateField} required value={fields.name} />
              <div className="grid content-start gap-1.5">
                <label className="text-sm font-medium" htmlFor="profile-email">Email</label>
                <input className="min-h-11 rounded-control border border-input bg-muted px-3" id="profile-email" readOnly value={profile.email} />
                <p className="text-xs text-muted-foreground">Email address cannot be changed here.</p>
              </div>
              <Field error={errors.phone} label="Phone" name="phone" onChange={updateField} value={fields.phone} />
              <Field error={errors.city} label="City" name="city" onChange={updateField} value={fields.city} />
              <Field error={errors.address} label="Address" name="address" onChange={updateField} value={fields.address} />
              <Field error={errors.image} label="Profile image URL" name="image" onChange={updateField} type="url" value={fields.image} />
            </div>
          </section>

          {role === "manager" ? (
            <section aria-labelledby="business-profile-heading" className="border-t border-border pt-6">
              <h2 className="font-display text-xl font-semibold" id="business-profile-heading">Business information</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="Business name" name="businessName" onChange={updateField} value={fields.businessName ?? ""} />
                <Field error={errors.businessImage} label="Business image URL" name="businessImage" onChange={updateField} type="url" value={fields.businessImage ?? ""} />
                <div className="sm:col-span-2">
                  <Field label="Business description" name="businessDescription" onChange={updateField} multiline value={fields.businessDescription ?? ""} />
                </div>
              </div>
            </section>
          ) : null}

          <div className="flex justify-end border-t border-border pt-5">
            <Button disabled={saving} type="submit">
              {saving ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Save aria-hidden="true" className="size-4" />}
              {saving ? "Saving…" : "Save profile"}
            </Button>
          </div>
        </div>
        <aside className="h-fit rounded-card border border-border bg-card p-5 text-center">
          <Avatar className="mx-auto size-24">
            {fields.image ? <AvatarImage alt="" src={fields.image} /> : null}
            <AvatarFallback><UserRound aria-hidden="true" className="size-9" /></AvatarFallback>
          </Avatar>
          <p className="mt-4 font-semibold">{fields.name || "Your name"}</p>
          <p className="mt-1 break-all text-sm text-muted-foreground">{profile.email}</p>
          <p className="mt-4 text-xs font-semibold tracking-wide text-accent uppercase">{role}</p>
        </aside>
      </form>
    </div>
  );
}
