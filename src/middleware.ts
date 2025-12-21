import createIntlMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { routing } from "./i18n/routing";

const intlMiddleware = createIntlMiddleware({
  ...routing,
  localeDetection: false,
});

const isLocalePrefixed = (pathname: string) => {
  const seg = pathname.split("/")[1];
  return routing.locales.includes(seg as (typeof routing.locales)[number]);
};

const getLocaleFromPathname = (pathname: string) => {
  const seg = pathname.split("/")[1];
  return routing.locales.includes(seg as (typeof routing.locales)[number])
    ? seg
    : routing.defaultLocale;
};

const isLoginRoute = (pathname: string, locale: string) =>
  pathname === `/${locale}` || pathname === `/${locale}/`;

const isVendorDashboardRoute = (pathname: string, locale: string) =>
  pathname === `/${locale}/dashboard` ||
  pathname.startsWith(`/${locale}/dashboard/`);

const isAdminRoute = (pathname: string, locale: string) =>
  pathname === `/${locale}/admin` ||
  pathname.startsWith(`/${locale}/admin/`);

async function fetchHasAnyRole(accessToken: string): Promise<{
  hasRole: boolean;
  isBanned: boolean;
}> {
  const base = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!base) return { hasRole: false, isBanned: false };

  try {
    const res = await fetch(`${base}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });

    if (!res.ok) {
      // اگر توکن نامعتبر/منقضی باشد، مثل بدون نقش/لاگین رفتار می‌کنیم
      return { hasRole: false, isBanned: false };
    }

    const data = (await res.json()) as { is_banned?: boolean; roles?: unknown[] };
    return {
      hasRole: Array.isArray(data.roles) && data.roles.length > 0,
      isBanned: Boolean(data.is_banned),
    };
  } catch {
    return { hasRole: false, isBanned: false };
  }
}

export default async function middleware(req: NextRequest) {
  // اول i18n: اگر locale در URL نیست، next-intl خودش redirect می‌دهد.
  const intlResponse = intlMiddleware(req);
  const location = intlResponse?.headers?.get("location");
  if (location) return intlResponse;

  const { pathname } = req.nextUrl;

  // اگر locale-prefixed نیست و next-intl هم redirect نداد، اجازه بده ادامه بده.
  // (حالت‌های خاص مثل فایل‌ها/استثناها که matcher رد کرده)
  if (!isLocalePrefixed(pathname)) {
    return intlResponse ?? NextResponse.next();
  }

  const locale = getLocaleFromPathname(pathname);
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });
  const accessToken = (token as { accessToken?: string } | null)?.accessToken;
  const isLoggedIn = Boolean(accessToken);

  // --- Vendor dashboard: فقط با لاگین ---
  if (isVendorDashboardRoute(pathname, locale) && !isLoggedIn) {
    return NextResponse.redirect(new URL(`/${locale}`, req.url));
  }

  // --- Admin routes: لاگین + نقش ---
  if (isAdminRoute(pathname, locale)) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL(`/${locale}`, req.url));
    }

    const { hasRole, isBanned } = await fetchHasAnyRole(accessToken!);
    if (isBanned) {
      return NextResponse.redirect(new URL(`/${locale}`, req.url));
    }

    if (!hasRole) {
      return NextResponse.redirect(new URL(`/${locale}/dashboard`, req.url));
    }
  }

  // --- Login route: اگر لاگین است، مستقیم بفرست داخل ---
  if (isLoginRoute(pathname, locale) && isLoggedIn) {
    const { hasRole, isBanned } = await fetchHasAnyRole(accessToken!);
    if (isBanned) {
      return NextResponse.next();
    }
    return NextResponse.redirect(
      new URL(hasRole ? `/${locale}/admin/dashboard` : `/${locale}/dashboard`, req.url)
    );
  }

  return intlResponse ?? NextResponse.next();
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};