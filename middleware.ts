import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Maintenance Mode Proxy (Next.js 16+ Proxy convention)
 *
 * Controlled by MAINTENANCE_MODE environment variable.
 * When true, serves a 503 maintenance page for all routes except:
 * - Static assets (_next/static, _next/image, public/)
 * - Health check endpoints
 * - Bypass via ?maintenance_bypass=true query param or x-maintenance-bypass header
 */
export function middleware(request: NextRequest) {
  const isMaintenanceMode = process.env.MAINTENANCE_MODE === "true";

  if (!isMaintenanceMode) {
    return NextResponse.next();
  }

  const pathname = request.nextUrl.pathname;

  // Always allow static assets and Next.js internals
  if (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/_next/image/") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.startsWith("/robots.txt") ||
    pathname.startsWith("/sitemap.xml") ||
    pathname.startsWith("/public/")
  ) {
    return NextResponse.next();
  }

  // Allow health check endpoints (for load balancers / monitoring)
  if (pathname === "/health" || pathname === "/api/health") {
    return NextResponse.next();
  }

  // Developer bypass: query param or header
  const bypassQuery = request.nextUrl.searchParams.get("maintenance_bypass");
  const bypassHeader = request.headers.get("x-maintenance-bypass");
  const bypassCookie = request.cookies.get("maintenance_bypass")?.value;

  if (bypassQuery === "true" || bypassHeader === "true" || bypassCookie === "true") {
    const response = NextResponse.next();
    // Clear the bypass cookie after use (optional - keeps bypass active for session)
    return response;
  }

  // Determine if this is an API request
  const isApiRoute = pathname.startsWith("/api/");

  // Build the maintenance response
  const maintenanceHtml = generateMaintenanceHtml(request.nextUrl.origin);

  if (isApiRoute) {
    return new NextResponse(
      JSON.stringify({
        error: "Service temporarily unavailable",
        message: "We're upgrading the site. Please try again later.",
        retryAfter: 3600,
      }),
      {
        status: 503,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": "3600",
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
          "X-Robots-Tag": "noindex, nofollow",
        },
      }
    );
  }

  // HTML page response for all other routes
  return new NextResponse(maintenanceHtml, {
    status: 503,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Retry-After": "3600",
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

/**
 * Generates a self-contained HTML maintenance page
 * Inlined styles to avoid dependency on _next/static assets which are allowed through
 */
function generateMaintenanceHtml(origin: string): string {
  // Brand colors from tailwind.config.ts
  const bgColor = "#FAFAF8";       // brand.bg
  const textColor = "#111111";     // brand.black
  const mutedColor = "#706E68";    // brand.muted
  const goldColor = "#B89A62";     // brand.gold
  const surfaceColor = "#FFFFFF";  // brand.surface
  const borderColor = "#E8E6E1";   // brand.border

  // Instagram URL from brand config
  const instagramUrl = "https://instagram.com/wasteindia";
  const contactEmail = "wasteindia.in@gmail.com";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>WASTE — Site Maintenance</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400;1,600&family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { height: 100%; }
    body {
      font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
      background: ${bgColor};
      color: ${textColor};
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
    .container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
    }
    .card {
      max-width: 28rem;
      width: 100%;
      text-align: center;
      background: ${surfaceColor};
      border: 1px solid ${borderColor};
      border-radius: 0.5rem;
      padding: 3rem 2rem;
    }
    .brand-name {
      font-family: "Cormorant Garamond", Georgia, serif;
      font-size: clamp(3rem, 8vw, 5rem);
      font-weight: 500;
      letter-spacing: -0.04em;
      color: ${textColor};
    }
    .tagline {
      margin-top: 1rem;
      font-size: 1.125rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: ${mutedColor};
    }
    .message-title {
      margin-top: 2.5rem;
      font-family: "Instrument Serif", Georgia, serif;
      font-size: clamp(1.75rem, 5vw, 2.5rem);
      font-weight: 400;
      line-height: 1.2;
      color: ${textColor};
    }
    .message-subtitle {
      margin-top: 1rem;
      font-size: 1rem;
      color: ${mutedColor};
    }
    .social-links {
      margin-top: 2.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1.5rem;
    }
    .social-link {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      color: ${textColor};
      text-decoration: none;
      font-size: 0.875rem;
      text-transform: uppercase;
      letter-spacing: 0.15em;
      transition: color 0.3s ease;
    }
    .social-link:hover { color: ${goldColor}; }
    .social-link svg { width: 1.25rem; height: 1.25rem; }
    .contact-info {
      margin-top: 2rem;
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: ${mutedColor};
    }
    .contact-info a { color: ${textColor}; text-decoration: underline; }
    .contact-info a:hover { color: ${goldColor}; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <div class="brand-name">WASTE</div>
      <p class="tagline">Made in India. Built for the world. 🇮🇳</p>

      <div class="message-title">We're upgrading the site.</div>
      <p class="message-subtitle">Back soon with something better.</p>

      <div class="social-links">
        <a href="${instagramUrl}" target="_blank" rel="noopener noreferrer" class="social-link" aria-label="Follow WASTE on Instagram">
          <svg fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
          <span>@wasteindia</span>
        </a>
      </div>

      <p class="contact-info">Questions? Email <a href="mailto:${contactEmail}">${contactEmail}</a></p>
    </div>
  </div>
</body>
</html>`;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     * - public/ (public folder assets)
     */
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|public/).*)",
  ],
};