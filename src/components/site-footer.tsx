import Link from "next/link";
import {
  BriefcaseBusiness,
} from "lucide-react";
import { BrandLink } from "@/components/brand-link";
import { CopyrightYear } from "@/components/copyright-year";
import { FooterNewsletter } from "@/components/footer-newsletter";

function InstagramMark() {
  return (
    <svg
      aria-hidden="true"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <rect height="17" rx="5" width="17" x="3.5" y="3.5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.7" cy="6.5" fill="currentColor" r="1" stroke="none" />
    </svg>
  );
}

function FacebookMark() {
  return (
    <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24">
      <path
        d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8h3.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

function XMark() {
  return (
    <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24">
      <path
        d="M18.901 1.153h3.68L14.54 10.56 24 22.847h-7.406l-5.8-7.584-6.636 7.584H.476l8.6-9.757L0 1.153h7.594l5.243 6.932zm-1.291 19.534h2.039L6.486 3.2H4.298z"
        fill="currentColor"
      />
    </svg>
  );
}

function externalHref(value: string | undefined): string | null {
  return value && /^https?:\/\/[^\s]+$/i.test(value) ? value : null;
}

const mainLinks = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/packages" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function SiteFooter() {
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
  const contactPhone = process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim();
  const socialLinks = [
    {
      label: "Instagram",
      href:
        externalHref(process.env.NEXT_PUBLIC_INSTAGRAM_URL) ??
        "https://www.instagram.com/",
      icon: <InstagramMark />,
    },
    {
      label: "Facebook",
      href:
        externalHref(process.env.NEXT_PUBLIC_FACEBOOK_URL) ??
        "https://www.facebook.com/",
      icon: <FacebookMark />,
    },
    {
      label: "LinkedIn",
      href:
        externalHref(process.env.NEXT_PUBLIC_LINKEDIN_URL) ??
        "https://www.linkedin.com/",
      icon: <BriefcaseBusiness aria-hidden="true" className="size-5" />,
    },
    {
      label: "X",
      href:
        externalHref(process.env.NEXT_PUBLIC_X_URL) ?? "https://x.com/",
      icon: <XMark />,
    },
  ];

  return (
    <footer className="bg-surface-dark text-on-dark">
      <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 md:gap-12 lg:grid-cols-4 lg:px-8 lg:py-16">
        <div>
          <BrandLink footer />
          <p className="mt-4 max-w-sm text-base text-on-dark-muted">
            A thoughtful place to discover catering services and bring people
            together around the table.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {socialLinks.map((social) => (
              <a
                aria-label={`CaterPro on ${social.label}`}
                className="inline-flex size-11 items-center justify-center rounded-control text-on-dark-muted transition-colors hover:bg-on-dark/10 hover:text-on-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft"
                href={social.href}
                key={social.label}
                rel="noopener noreferrer"
                target="_blank"
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Quick links">
          <h2 className="font-display text-xl font-semibold">Quick links</h2>
          <ul className="mt-4 space-y-2">
            {mainLinks.map((link) => (
              <li key={link.href}>
                <Link
                  className="inline-flex min-h-11 items-center text-on-dark-muted transition-colors hover:text-on-dark focus-visible:outline-none"
                  href={link.href}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-display text-xl font-semibold">Contact</h2>
          <div className="mt-4 space-y-2 text-on-dark-muted">
            {contactEmail ? (
              <a
                className="block min-h-11 py-2 hover:text-on-dark focus-visible:outline-none"
                href={`mailto:${contactEmail}`}
              >
                {contactEmail}
              </a>
            ) : null}
            {contactPhone ? (
              <a
                className="block min-h-11 py-2 hover:text-on-dark focus-visible:outline-none"
                href={`tel:${contactPhone}`}
              >
                {contactPhone}
              </a>
            ) : null}
            {!contactEmail && !contactPhone ? (
              <p className="py-2 text-sm">
                Send us a message and we’ll reply by email.
              </p>
            ) : null}
            <Link
              className="inline-flex min-h-11 items-center text-on-dark underline underline-offset-4 hover:text-accent-soft focus-visible:outline-none"
              href="/contact"
            >
              Visit Contact Us
            </Link>
          </div>
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold">Stay in the loop</h2>
          <p className="mb-4 mt-2 text-sm text-on-dark-muted">
            Get occasional notes about gatherings and catering.
          </p>
          <FooterNewsletter />
        </div>
      </div>

      <div className="border-t border-on-dark-muted/25">
        <p className="mx-auto max-w-[1200px] px-4 py-5 text-sm text-on-dark-muted sm:px-6 lg:px-8">
          <CopyrightYear /> CaterPro. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
