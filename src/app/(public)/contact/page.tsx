import { Suspense } from "react";
import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { RevealSection } from "@/components/ui-kit/motion-primitives";

type ContactPageProps = Readonly<{
  searchParams: Promise<{ topic?: string | string[] }>;
}>;

async function ContactFormForTopic({ searchParams }: ContactPageProps) {
  const { topic } = await searchParams;
  return (
    <ContactForm
      defaultSubject={topic === "partner" ? "Become a catering partner" : ""}
    />
  );
}

export default function ContactPage({ searchParams }: ContactPageProps) {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
  const phone = process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim();

  return (
    <main
      className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
      id="main-content"
    >
      <RevealSection className="relative mt-4 overflow-hidden rounded-[28px] bg-[#f7eddf] p-6 sm:p-10 lg:p-14">
      <div className="relative grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
        <aside className="flex flex-col justify-between rounded-[24px] bg-[#2b1710] p-6 text-[#fff8f0] sm:p-8 lg:p-9">
          <div>
          <p className="text-xs font-bold tracking-[0.22em] text-[#e9c46a] uppercase">We’re here for it</p>
          <h1 className="mt-4 font-display text-4xl leading-tight tracking-[-0.04em] sm:text-5xl">
            Let’s talk about <em className="text-[#e9c46a]">your gathering.</em>
          </h1>
          <p className="mt-4 leading-relaxed text-[#c9b8ac]">
            Share a few details in the form and we’ll be glad to help you find
            your way around CaterPro.
          </p>
          <div className="mt-7 space-y-3">
            {email ? (
              <a
                className="inline-flex min-h-11 items-center gap-3 text-[#e9c46a] underline underline-offset-4"
                href={`mailto:${email}`}
              >
                <Mail aria-hidden="true" className="size-4" />
                {email}
              </a>
            ) : null}
            {phone ? (
              <a
                className="flex min-h-11 items-center gap-3 text-[#e9c46a] underline underline-offset-4"
                href={`tel:${phone}`}
              >
                <Phone aria-hidden="true" className="size-4" />
                {phone}
              </a>
            ) : null}
          </div>
          </div>
          <p className="mt-8 border-t border-white/15 pt-5 text-sm text-[#c9b8ac]">
            Are you a catering business?{" "}
            <Link className="text-[#e9c46a] underline underline-offset-4" href="/register">
              Create an account
            </Link>
            , then send us a message with your business name. An administrator
            will activate your partner workspace.
          </p>
        </aside>
        <div className="rounded-[24px] border border-[#decdb8] bg-[#fffaf3] p-1.5 shadow-[0_20px_60px_-40px_#442418] sm:p-2">
          <Suspense fallback={<ContactForm />}>
            <ContactFormForTopic searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
      </RevealSection>
    </main>
  );
}
