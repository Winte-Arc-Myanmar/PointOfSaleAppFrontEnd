/**
 * Proxy - protects dashboard routes.
 * systemAdmin has full access. Regular users are gated by per-branch permissions.
 * /admin/* routes are system-admin only.
 */

import { auth } from "@/server/auth";
import type { UserType, BranchAccess } from "@/core/domain/types/auth";
import { holdsPermission } from "@/core/domain/services/permission-names";
import { loginUrlFor } from "@/lib/login-return";

const publicPaths = ["/login", "/register"];

/** Pages hidden on the Linkit branch. Direct address-bar visits are turned away. */
const hiddenRoutePrefixes = [
  "/tip-pools",
  "/checkout",
  "/sections",
  "/table-sessions",
  "/reservations",
  "/printer-setup",
  "/bundles",
  "/recipes",
  "/pricing-schedules",
  "/branches",
  "/vendors",
  "/purchase-requisitions",
  "/purchase-orders",
  "/vendor-invoices",
  "/transfer-orders",
  "/transfer-order-lines",
  "/grn-lines",
  "/goods-received-notes",
  "/landed-cost-allocations",
  "/exchange-rates",
  "/reconciliation-matches",
  "/fixed-assets",
  "/depreciation-schedules",
  "/chart-of-accounts",
  "/accounting-periods",
  "/journal-entries",
  "/journal-lines",
  "/bank-statements",
  "/bank-statement-lines",
  "/tenants",
  "/admin",
];

function isHiddenRoute(pathname: string): boolean {
  return hiddenRoutePrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

interface RoutePermission {
  prefix: string;
  permissions: string[];
}

const permissionRoutes: RoutePermission[] = [
  { prefix: "/customers", permissions: ["customers:read"] },
  { prefix: "/guest-cards", permissions: ["guestcard:card:read"] },
  { prefix: "/vendors", permissions: ["vendors:read"] },
  { prefix: "/loyalty-ledger", permissions: ["loyalty-ledger:read"] },
  {
    prefix: "/customer-interactions",
    permissions: ["customer-interactions:read"],
  },
  { prefix: "/tenants", permissions: ["tenants:read"] },
  { prefix: "/users", permissions: ["iam:user:write"] },
  { prefix: "/roles", permissions: ["iam:role:write"] },
  { prefix: "/categories", permissions: ["categories:read"] },
  { prefix: "/branches", permissions: ["branches:read"] },
  { prefix: "/locations", permissions: ["locations:read"] },
  { prefix: "/dining-zones", permissions: ["dining-zones:read"] },
  { prefix: "/dining-tables", permissions: ["dining-tables:read"] },
  { prefix: "/sections", permissions: ["sections:read"] },
  { prefix: "/kitchen-printers", permissions: ["kitchen-printers:read"] },
  { prefix: "/table-sessions", permissions: ["table-sessions:read"] },
  { prefix: "/kds-stations", permissions: ["kds-stations:read"] },
  { prefix: "/kds-tickets", permissions: ["kds-tickets:read"] },
  { prefix: "/reservations", permissions: ["reservations:read"] },
  { prefix: "/waitlist", permissions: ["waitlist:read"] },
  { prefix: "/tip-pools", permissions: ["tip-pools:read"] },
  { prefix: "/modifier-groups", permissions: ["modifier-groups:read"] },
  { prefix: "/counter-orders", permissions: ["counter-orders:read"] },
  { prefix: "/inventory-ledger", permissions: ["inventory-ledger:read"] },
  { prefix: "/uom", permissions: ["uom:read"] },
  { prefix: "/products", permissions: ["products:read"] },
  { prefix: "/recipes", permissions: ["recipes:read"] },
  { prefix: "/bundles", permissions: ["bundles:read"] },
  { prefix: "/pricing-schedules", permissions: ["pricing-schedules:read"] },
  { prefix: "/uploads", permissions: ["uploads:read"] },
  { prefix: "/sales-orders", permissions: ["sales-orders:read"] },
  { prefix: "/order-edits", permissions: ["sales-orders:read"] },
  { prefix: "/reports", permissions: ["reports:read"] },
  { prefix: "/dashboard", permissions: ["reports:read"] },
  { prefix: "/promotion-rules", permissions: ["promotion-rules:read"] },
  { prefix: "/extra-fees", permissions: ["products:read"] },
  { prefix: "/discount-reasons", permissions: ["discount-reasons:read"] },
  { prefix: "/void-reasons", permissions: ["void-reasons:read"] },
  { prefix: "/pos-registers", permissions: ["pos-registers:read"] },
  { prefix: "/venue-setup", permissions: ["pos:venue-setting:write"] },
  { prefix: "/ktv-rooms", permissions: ["hospitality:ktv-room:read"] },
  { prefix: "/spa-packages", permissions: ["hospitality:spa-package:read"] },
  { prefix: "/spa-rooms", permissions: ["hospitality:spa-room:read"] },
  { prefix: "/pos-sessions", permissions: ["pos-sessions:read"] },
  { prefix: "/payment-methods", permissions: ["payment-methods:read"] },
  { prefix: "/chart-of-accounts", permissions: ["chart-of-accounts:read"] },
  { prefix: "/accounting-periods", permissions: ["accounting-periods:read"] },
  { prefix: "/exchange-rates", permissions: ["exchange-rates:read"] },
  { prefix: "/tax-rates", permissions: ["tax-rates:read"] },
  { prefix: "/journal-entries", permissions: ["journal-entries:read"] },
  { prefix: "/journal-lines", permissions: ["journal-lines:read"] },
  { prefix: "/bank-statements", permissions: ["bank-statements:read"] },
  { prefix: "/bank-statement-lines", permissions: ["bank-statement-lines:read"] },
  { prefix: "/transfer-orders", permissions: ["transfer-orders:read"] },
  {
    prefix: "/transfer-order-lines",
    permissions: ["transfer-order-lines:read"],
  },
  {
    prefix: "/purchase-requisitions",
    permissions: ["purchase-requisitions:read"],
  },
  { prefix: "/purchase-orders", permissions: ["purchase-orders:read"] },
  {
    prefix: "/goods-received-notes",
    permissions: ["goods-received-notes:read"],
  },
  { prefix: "/grn-lines", permissions: ["grn-lines:read"] },
  { prefix: "/vendor-invoices", permissions: ["vendor-invoices:read"] },
  {
    prefix: "/landed-cost-allocations",
    permissions: ["landed-cost-allocations:read"],
  },
  { prefix: "/reconciliation-matches", permissions: ["reconciliation-matches:read"] },
  { prefix: "/fixed-assets", permissions: ["fixed-assets:read"] },
  { prefix: "/depreciation-schedules", permissions: ["depreciation-schedules:read"] },
  { prefix: "/checkout", permissions: ["sales:checkout:write"] },
  { prefix: "/refunds", permissions: ["sales:refund:write", "sales:refund:read"] },
  { prefix: "/receipts", permissions: ["sales:receipt:read"] },
];

function checkPermission(
  userType: UserType | undefined,
  access: BranchAccess[] | undefined,
  activeBranch: string | undefined,
  required: string[]
): boolean {
  if (userType === "systemAdmin") return true;
  if (required.length === 0) return true;
  if (!access || !activeBranch) return false;
  const entry = access.find((a) => a.branchId === activeBranch);
  if (!entry) return false;
  return required.some((p) => holdsPermission(entry.permissions, p));
}

/** Where a signed-in user lands: the dashboard if allowed, else the first page they may open. */
const landingOrder = ["/dashboard", "/products", ...permissionRoutes.map((r) => r.prefix)];
const NO_ACCESS = "/no-access";

function landingFor(
  userType: UserType | undefined,
  access: BranchAccess[] | undefined,
  activeBranch: string | undefined
): string {
  for (const path of landingOrder) {
    if (isHiddenRoute(path)) continue;
    const route = permissionRoutes.find((r) => path.startsWith(r.prefix));
    if (!route || checkPermission(userType, access, activeBranch, route.permissions)) {
      return path;
    }
  }
  return NO_ACCESS;
}

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const pathname = req.nextUrl.pathname;
  const isPublic = publicPaths.some((p) => pathname.startsWith(p));

  if (!isLoggedIn && !isPublic) {
    return Response.redirect(
      new URL(loginUrlFor(pathname + req.nextUrl.search), req.nextUrl),
    );
  }
  if (isLoggedIn && req.auth) {
    const userType = (req.auth.user as { type?: UserType } | undefined)?.type;
    const activeBranch = req.auth.activeBranch;
    const access = req.auth.access;
    // Never redirect a page to itself: a user allowed nowhere ends on /no-access.
    const goTo = (target: string) =>
      target === pathname ? undefined : Response.redirect(new URL(target, req.nextUrl));

    if (pathname.startsWith("/login")) {
      return goTo(landingFor(userType, access, activeBranch));
    }

    if (isHiddenRoute(pathname)) {
      return goTo(landingFor(userType, access, activeBranch));
    }

    const adminPages = ["/admin", "/role-templates"];
    if (adminPages.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
      if (userType !== "systemAdmin") {
        return goTo(landingFor(userType, access, activeBranch));
      }
      return undefined;
    }

    for (const route of permissionRoutes) {
      if (pathname.startsWith(route.prefix)) {
        if (!checkPermission(userType, access, activeBranch, route.permissions)) {
          return goTo(landingFor(userType, access, activeBranch));
        }
        break;
      }
    }
  }

  return undefined;
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon\\.png|apple-icon\\.png|tab-icon\\.png|logo\\.svg|logo\\.png).*)"],
};
