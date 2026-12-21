"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "@/components/ui-kit/motion-toast";
import { z } from "zod";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const contactSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name.").max(100),
    email: z.string().trim().email("Enter a valid email address.").max(254),
    subject: z.string().trim().min(3, "Add a short subject.").max(120),
    message: z.string().trim().min(10, "Write at least 10 characters.").max(2000),
  })
  .strict();

type ContactValues = z.infer<typeof contactSchema>;

const recipientSchema = z.string().trim().email();

export function ContactForm({
  recipient,
}: Readonly<{ recipient: string }>) {
  const [emailDraftHref, setEmailDraftHref] = useState<string | null>(null);
  const parsedRecipient = recipientSchema.safeParse(recipient);
  const recipientEmail = parsedRecipient.success ? parsedRecipient.data : null;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  function onSubmit(values: ContactValues) {
    if (!recipientEmail) {
      toast.error("CaterPro’s contact email is not configured yet.");
      return;
    }

    const body = [
      "Hello CaterPro team,",
      "",
      values.message,
      "",
      `Name: ${values.name}`,
      `Email: ${values.email}`,
    ].join("\n");

    setEmailDraftHref(
      `mailto:${recipientEmail}?subject=${encodeURIComponent(`[CaterPro] ${values.subject}`)}&body=${encodeURIComponent(body)}`,
    );
    toast.info("Your email draft is ready. Review it and send it from your email app.");
  }

  return (
    <form
      className="rounded-card border border-border bg-card p-6 sm:p-8"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      onChange={() => setEmailDraftHref(null)}
    >
      <h2 className="font-display text-2xl font-semibold">Send us a message</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {recipientEmail
          ? "We’ll prepare an email for you to review and send from your email app."
          : "Email messaging is unavailable until CaterPro’s contact email is configured."}
      </p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="contact-name">Name</Label>
          <Input
            autoComplete="name"
            id="contact-name"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          {errors.name ? (
            <p className="mt-1 text-sm text-destructive" role="alert">
              {errors.name.message}
            </p>
          ) : null}
        </div>
        <div>
          <Label htmlFor="contact-email">Email</Label>
          <Input
            autoComplete="email"
            id="contact-email"
            type="email"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email ? (
            <p className="mt-1 text-sm text-destructive" role="alert">
              {errors.email.message}
            </p>
          ) : null}
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="contact-subject">Subject</Label>
          <Input
            id="contact-subject"
            aria-invalid={Boolean(errors.subject)}
            {...register("subject")}
          />
          {errors.subject ? (
            <p className="mt-1 text-sm text-destructive" role="alert">
              {errors.subject.message}
            </p>
          ) : null}
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="contact-message">Message</Label>
          <Textarea
            className="min-h-36"
            id="contact-message"
            aria-invalid={Boolean(errors.message)}
            {...register("message")}
          />
          {errors.message ? (
            <p className="mt-1 text-sm text-destructive" role="alert">
              {errors.message.message}
            </p>
          ) : null}
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button disabled={isSubmitting || !recipientEmail} type="submit">
          {isSubmitting ? "Preparing…" : "Prepare email draft"}
        </Button>
        {emailDraftHref ? (
          <a className={buttonVariants({ variant: "outline" })} href={emailDraftHref}>
            Open email draft
          </a>
        ) : null}
      </div>
    </form>
  );
}
