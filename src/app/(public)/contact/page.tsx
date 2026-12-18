import Link from "next/link";
import { PageHeader } from "@/components/ui-kit/page-header";

export default function ContactPage() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
  const phone = process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim();

  return (
    <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-12 sm:px-6 lg:px-8 lg:py-16" id="main-content">
      <PageHeader
        title="Contact Us"
        description="Have a question about planning an event? We’d be glad to hear from you."
      />
      <div className="mt-8 space-y-4 text-muted-foreground">
        {email ? (
          <p>
            Email:{" "}
            <a className="text-primary underline" href={`mailto:${email}`}>
              {email}
            </a>
          </p>
        ) : null}
        {phone ? (
          <p>
            Phone:{" "}
            <a className="text-primary underline" href={`tel:${phone}`}>
              {phone}
            </a>
          </p>
        ) : null}
        {!email && !phone ? (
          <p>Contact information will be published here.</p>
        ) : null}
        <p>
          Catering partners can{" "}
          <Link className="text-primary underline" href="/register">
            create an account
          </Link>{" "}
          to get started.
        </p>
      </div>
    </main>
  );
}
