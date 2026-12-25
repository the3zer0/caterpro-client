"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "@/components/ui-kit/motion-toast";
import { z } from "zod";
import { ApiError, apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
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

export function ContactForm({
  defaultSubject = "",
}: Readonly<{ defaultSubject?: string }>) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: defaultSubject, message: "" },
  });

  async function onSubmit(values: ContactValues) {
    try {
      await apiFetch("/api/public/contact", {
        method: "POST",
        body: JSON.stringify(values),
      });
      toast.success("Message sent. We’ll get back to you soon.");
      reset({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Your message could not be sent. Please try again.",
      );
    }
  }

  return (
    <form
      className="rounded-card border border-border bg-card p-6 sm:p-8"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
    >
      <h2 className="font-display text-2xl font-semibold">Send us a message</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Your message goes straight to the CaterPro team. We reply by email.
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
        <Button disabled={isSubmitting} type="submit">
          {isSubmitting ? "Sending…" : "Send message"}
        </Button>
      </div>
    </form>
  );
}
