"use client";

import { BRAND_CONFIG } from "@/lib/config/brand";

export function MaintenancePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-bg px-4">
      <div className="max-w-md w-full text-center">
        <div className="font-cormorant text-5xl md:text-7xl font-medium text-brand-black tracking-tighter">
          WASTE
        </div>
        <p className="mt-4 text-lg font-sans text-brand-muted uppercase tracking-wider">
          {BRAND_CONFIG.tagline}
        </p>

        <div className="mt-10">
          <h1 className="font-instrument text-3xl md:text-4xl font-normal text-brand-black leading-tight">
            We're upgrading the site.
          </h1>
          <p className="mt-4 text-brand-muted font-sans text-base md:text-lg">
            Back soon with something better.
          </p>
        </div>

        <div className="mt-10 flex items-center justify-center gap-6">
          <a
            href={BRAND_CONFIG.socials.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 text-brand-black hover:text-brand-gold transition-colors duration-300"
            aria-label="Follow us on Instagram"
          >
            <svg
              className="w-5 h-5"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
            </svg>
            <span className="font-sans text-sm uppercase tracking-widest">@{BRAND_CONFIG.socials.instagram.handle.replace("@", "")}</span>
          </a>
        </div>

        <p className="mt-8 text-xs text-brand-muted font-sans tracking-wide">
          Questions? Email {BRAND_CONFIG.contact.officialBusinessEmail}
        </p>
      </div>
    </main>
  );
}