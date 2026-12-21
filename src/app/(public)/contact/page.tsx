import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { PageHeader } from "@/components/ui-kit/page-header";

export default function ContactPage() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
  const phone = process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim();

  return (
    <main
      className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
      id="main-content"
    >
      <PageHeader
        title="Contact Us"
        description="Have a question about planning an event? We’d be glad to hear from you."
      />
      <div className="mt-10 grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
        <aside className="rounded-card border border-border bg-card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold">
            Let’s talk about your gathering
          </h2>
          <p className="mt-3 text-muted-foreground">
            Share a few details in the form and we’ll be glad to help you find
            your way around CaterPro.
          </p>
          <div className="mt-6 space-y-3">
            {email ? (
              <a
                className="inline-flex min-h-11 items-center gap-3 text-primary underline underline-offset-4"
                href={`mailto:${email}`}
              >
                <Mail aria-hidden="true" className="size-4" />
                {email}
              </a>
            ) : null}
            {phone ? (
              <a
                className="flex min-h-11 items-center gap-3 text-primary underline underline-offset-4"
                href={`tel:${phone}`}
              >
                <Phone aria-hidden="true" className="size-4" />
                {phone}
              </a>
            ) : null}
          </div>
          <p className="mt-6 border-t border-border pt-5 text-sm text-muted-foreground">
            Are you a catering business?{" "}
            <Link className="text-primary underline underline-offset-4" href="/register">
              Create a partner account
            </Link>{" "}
            to get started.
          </p>
        </aside>
        <ContactForm recipient={email ?? ""} />
      </div>
    </main>
  );
}
