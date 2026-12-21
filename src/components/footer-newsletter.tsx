"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "@/components/ui-kit/motion-toast";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const newsletterSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

type NewsletterValues = z.infer<typeof newsletterSchema>;

export function FooterNewsletter() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterValues>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: "" },
  });

  function onSubmit() {
    toast.info(
      "Thanks for your interest. Newsletter sign-up is not connected yet.",
    );
    reset();
  }

  return (
    <form
      className="space-y-3"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
    >
      <Label className="text-on-dark" htmlFor="newsletter-email">
        Email address
      </Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          autoComplete="email"
          className="border-on-dark-muted bg-on-dark text-foreground placeholder:text-muted-foreground"
          id="newsletter-email"
          type="email"
          aria-describedby={
            errors.email ? "newsletter-email-error" : undefined
          }
          aria-invalid={Boolean(errors.email)}
          placeholder="you@example.com"
          {...register("email")}
        />
        <Button className="shrink-0" disabled={isSubmitting} type="submit">
          Subscribe
        </Button>
      </div>
      {errors.email ? (
        <p
          className="text-sm text-on-dark"
          id="newsletter-email-error"
          role="alert"
        >
          {errors.email.message}
        </p>
      ) : (
        <p className="text-sm text-on-dark-muted">
          Updates about catering and events. No spam.
        </p>
      )}
    </form>
  );
}
