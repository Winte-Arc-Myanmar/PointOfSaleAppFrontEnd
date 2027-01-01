"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, X } from "lucide-react";
import { motion } from "framer-motion";
import { SidebarMenu } from "./SidebarMenu";
import { TAB_STORAGE_KEY } from "./tab-storage";
import { Navbar } from "./Navbar";
import { SessionExpiryWarning } from "./SessionExpiryWarning";
import { AiHelperChat } from "@/features/ai-helper/presentation/AiHelperChat";
import {
  getFlatSidebarMenuItems,
  itemMatchesPath,
} from "@/presentation/components/layout/sidebar-menu-config";
import { PageGroupTabs } from "./PageGroupTabs";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/presentation/components/ui/dropdown-menu";
import { useLanguage } from "@/presentation/providers/LanguageProvider";
import type { TranslationKey } from "@/presentation/i18n/translations";

const routeTitles: Record<string, string> = {
  "/venue-setup": "Shop settings",
  "/ktv-rooms": "KTV rooms",
  "/hostesses": "Hostesses",
  "/spa-packages": "SPA packages",
  "/spa-rooms": "SPA rooms",
  "/products": "Products",
  "/recipes": "Recipes",
  "/bundles": "Bundles",
  "/pricing-schedules": "Pricing Schedules",
  "/modifier-groups": "Modifier Groups",
  "/tenants": "Shops",
  "/users": "Users",
  "/categories": "Categories",
  "/branches": "Branches",
  "/locations": "Locations",
  "/dining-zones": "Dining Zones",
  "/dining-tables": "Dining Tables",
  "/sections": "Sections",
  "/kitchen-printers": "Printers",
  "/printer-setup": "Printer Setup",
  "/table-sessions": "Table Sessions",
  "/kds-stations": "KDS Stations",
  "/kds-tickets": "KDS Tickets",
  "/reservations": "Reservations",
  "/waitlist": "Waitlist",
  "/tip-pools": "Tip Pools",
  "/counter-orders": "Counter Orders",
  "/reports": "Reports",
  "/dashboard": "Dashboard",
  "/discount-reasons": "Discount Reasons",
  "/void-reasons": "Void Reasons",
  "/inventory-ledger": "Inventory ledger",
  "/uom-classes": "UOM Classes",
  "/uoms": "UOMs",
  "/roles": "Roles",
  "/role-templates": "Role templates",
  "/data-transfer": "Import / Export",
  "/admin/onboard": "New shop",
  "/admin/create-user": "Create user",
  "/admin/assign-permissions": "Assign permissions",
  "/admin/assign-role": "Assign role",
  "/chart-of-accounts": "Chart of Accounts",
  "/accounting-periods": "Accounting Periods",
  "/exchange-rates": "Exchange Rates",
  "/tax-rates": "Tax Rates",
  "/card-tiers": "Card Tiers",
  "/memberships": "Guest Wallets",
  "/guest-cards": "Guest Cards",
  "/journal-entries": "Journal Entries",
  "/journal-lines": "Journal Lines",
  "/bank-statements": "Bank Statements",
  "/bank-statement-lines": "Bank Statement Lines",
  "/transfer-orders": "Transfer Orders",
  "/transfer-order-lines": "Transfer Order Lines",
  "/purchase-requisitions": "Purchase Requisitions",
  "/purchase-orders": "Purchase Orders",
  "/goods-received-notes": "Goods Received Notes",
  "/grn-lines": "GRN Lines",
  "/vendor-invoices": "Vendor Invoices",
  "/landed-cost-allocations": "Landed Cost Allocations",
  "/reconciliation-matches": "Reconciliation Matches",
  "/fixed-assets": "Fixed Assets",
  "/depreciation-schedules": "Depreciation Schedules",
};

function getTitle(pathname: string): string {
  if (pathname.startsWith("/tenants/") && pathname.endsWith("/edit"))
    return "Edit tenant";
  if (pathname.startsWith("/tenants/")) return "Tenant";
  if (pathname.startsWith("/categories/") && pathname.endsWith("/edit"))
    return "Edit category";
  if (pathname.startsWith("/categories/")) return "Category";
  if (pathname.startsWith("/branches/") && pathname.endsWith("/edit"))
    return "Edit branch";
  if (pathname.startsWith("/branches/")) return "Branch";
  if (pathname.startsWith("/locations/") && pathname.endsWith("/edit"))
    return "Edit location";
  if (pathname.startsWith("/locations/")) return "Location";
  if (pathname.startsWith("/dining-zones/") && pathname.endsWith("/edit"))
    return "Edit dining zone";
  if (pathname.startsWith("/dining-zones/")) return "Dining zone";
  if (pathname.startsWith("/dining-tables/") && pathname.endsWith("/edit"))
    return "Edit dining table";
  if (pathname.startsWith("/dining-tables/")) return "Dining table";
  if (pathname.startsWith("/sections/") && pathname.endsWith("/edit"))
    return "Edit section";
  if (pathname.startsWith("/sections/")) return "Section";
  if (pathname.startsWith("/ktv-rooms/")) return "Edit KTV room";
  if (pathname.startsWith("/hostesses/")) return "Edit hostess";
  if (pathname.startsWith("/spa-packages/")) return "Edit SPA package";
  if (pathname.startsWith("/spa-rooms/")) return "Edit SPA room";
  if (pathname.startsWith("/kitchen-printers/") && pathname.endsWith("/edit"))
    return "Edit printer";
  if (pathname.startsWith("/kitchen-printers/")) return "Kitchen printer";
  if (pathname.startsWith("/table-sessions/") && pathname.endsWith("/edit"))
    return "Edit table session";
  if (pathname.startsWith("/table-sessions/")) return "Table session";
  if (pathname.startsWith("/kds-stations/") && pathname.endsWith("/edit"))
    return "Edit KDS station";
  if (pathname.startsWith("/kds-stations/")) return "KDS station";
  if (pathname.startsWith("/kds-tickets/")) return "KDS ticket";
  if (pathname.startsWith("/reservations/") && pathname.endsWith("/edit"))
    return "Edit reservation";
  if (pathname.startsWith("/reservations/")) return "Reservation";
  if (pathname.startsWith("/waitlist/") && pathname.endsWith("/edit"))
    return "Edit waitlist entry";
  if (pathname.startsWith("/waitlist/")) return "Waitlist entry";
  if (pathname.startsWith("/tip-pools/") && pathname.endsWith("/edit"))
    return "Edit tip pool";
  if (pathname.startsWith("/tip-pools/")) return "Tip pool";
  if (pathname.startsWith("/counter-orders/")) return "Counter order";
  if (pathname.startsWith("/inventory-ledger/")) return "Ledger entry";
  if (pathname.startsWith("/uom-classes/") && pathname.endsWith("/edit"))
    return "Edit UOM class";
  if (pathname.startsWith("/uom-classes/")) return "UOM class";
  if (pathname.startsWith("/uoms/") && pathname.endsWith("/edit"))
    return "Edit UOM";
  if (pathname.startsWith("/uoms/")) return "UOM";
  if (pathname.startsWith("/users/") && pathname.endsWith("/edit"))
    return "Edit user";
  if (pathname.startsWith("/users/")) return "User";
  if (pathname.startsWith("/roles/") && pathname.endsWith("/edit"))
    return "Edit role";
  if (pathname.startsWith("/roles/")) return "Role";
  if (pathname.startsWith("/products/") && pathname.endsWith("/edit"))
    return "Edit product";
  if (pathname.startsWith("/products/")) return "Product";
  if (pathname.startsWith("/recipes/") && pathname.endsWith("/edit"))
    return "Edit recipe";
  if (pathname.startsWith("/recipes/")) return "Recipe";
  if (pathname.startsWith("/bundles/") && pathname.endsWith("/edit"))
    return "Edit bundle";
  if (pathname.startsWith("/bundles/")) return "Bundle";
  if (pathname.startsWith("/pricing-schedules/") && pathname.endsWith("/edit"))
    return "Edit pricing schedule";
  if (pathname.startsWith("/pricing-schedules/")) return "Pricing schedule";
  if (pathname.startsWith("/modifier-groups/") && pathname.endsWith("/edit"))
    return "Edit modifier group";
  if (pathname.startsWith("/modifier-groups/")) return "Modifier group";
  if (pathname.startsWith("/discount-reasons/") && pathname.endsWith("/edit"))
    return "Edit discount reason";
  if (pathname.startsWith("/discount-reasons/")) return "Discount reason";
  if (pathname.startsWith("/void-reasons/") && pathname.endsWith("/edit"))
    return "Edit void reason";
  if (pathname.startsWith("/void-reasons/")) return "Void reason";
  if (pathname.startsWith("/chart-of-accounts/") && pathname.endsWith("/edit"))
    return "Edit chart account";
  if (pathname.startsWith("/chart-of-accounts/")) return "Chart account";
  if (pathname.startsWith("/accounting-periods/") && pathname.endsWith("/edit"))
    return "Edit accounting period";
  if (pathname.startsWith("/accounting-periods/")) return "Accounting period";
  if (pathname.startsWith("/exchange-rates/") && pathname.endsWith("/edit"))
    return "Edit exchange rate";
  if (pathname.startsWith("/exchange-rates/")) return "Exchange rate";
  if (pathname.startsWith("/tax-rates/") && pathname.endsWith("/edit"))
    return "Edit tax rate";
  if (pathname.startsWith("/tax-rates/")) return "Tax rate";
  if (
    pathname.startsWith("/card-tiers/") &&
    pathname.endsWith("/edit")
  )
    return "Edit card tier";
  if (pathname.startsWith("/card-tiers/"))
    return "Card tier";
  if (pathname.startsWith("/memberships/")) return "Guest wallet";
  if (pathname.startsWith("/guest-cards/")) return "Guest card";
  if (pathname.startsWith("/journal-entries/") && pathname.endsWith("/edit"))
    return "Edit journal entry";
  if (pathname.startsWith("/journal-entries/")) return "Journal entry";
  if (pathname.startsWith("/journal-lines/") && pathname.endsWith("/edit"))
    return "Edit journal line";
  if (pathname.match(/^\/journal-lines\/[^/]+\/[^/]+$/)) return "Journal line";
  if (pathname.startsWith("/journal-lines/")) return "Journal lines";
  if (pathname.startsWith("/bank-statements/") && pathname.endsWith("/edit"))
    return "Edit bank statement";
  if (pathname.startsWith("/bank-statements/")) return "Bank statement";
  if (pathname.startsWith("/bank-statement-lines/") && pathname.endsWith("/edit"))
    return "Edit bank statement line";
  if (pathname.match(/^\/bank-statement-lines\/[^/]+\/[^/]+$/)) return "Bank statement line";
  if (pathname.startsWith("/bank-statement-lines/")) return "Bank statement lines";
  if (pathname.startsWith("/transfer-orders/") && pathname.endsWith("/edit"))
    return "Edit transfer order";
  if (pathname.startsWith("/transfer-orders/")) return "Transfer order";
  if (pathname.startsWith("/transfer-order-lines/") && pathname.endsWith("/edit"))
    return "Edit transfer order line";
  if (pathname.match(/^\/transfer-order-lines\/[^/]+\/[^/]+$/))
    return "Transfer order line";
  if (pathname.startsWith("/transfer-order-lines/")) return "Transfer order lines";
  if (pathname.startsWith("/purchase-requisitions/") && pathname.endsWith("/edit"))
    return "Edit purchase requisition";
  if (pathname.startsWith("/purchase-requisitions/")) return "Purchase requisition";
  if (pathname.startsWith("/purchase-orders/") && pathname.endsWith("/edit"))
    return "Edit purchase order";
  if (pathname.startsWith("/purchase-orders/")) return "Purchase order";
  if (pathname.startsWith("/goods-received-notes/") && pathname.endsWith("/edit"))
    return "Edit goods received note";
  if (pathname.startsWith("/goods-received-notes/")) return "Goods received note";
  if (pathname.startsWith("/grn-lines/") && pathname.endsWith("/edit"))
    return "Edit GRN line";
  if (pathname.match(/^\/grn-lines\/[^/]+\/[^/]+$/)) return "GRN line";
  if (pathname.startsWith("/grn-lines/")) return "GRN lines";
  if (pathname.startsWith("/vendor-invoices/") && pathname.endsWith("/edit"))
    return "Edit vendor invoice";
  if (pathname.startsWith("/vendor-invoices/")) return "Vendor invoice";
  if (
    pathname.startsWith("/landed-cost-allocations/") &&
    pathname.endsWith("/edit")
  )
    return "Edit landed cost allocation";
  if (pathname.startsWith("/landed-cost-allocations/"))
    return "Landed cost allocation";
  if (pathname.startsWith("/reconciliation-matches/") && pathname.endsWith("/edit"))
    return "Edit reconciliation match";
  if (pathname.startsWith("/reconciliation-matches/")) return "Reconciliation match";
  if (pathname.startsWith("/fixed-assets/") && pathname.endsWith("/edit"))
    return "Edit fixed asset";
  if (pathname.startsWith("/fixed-assets/")) return "Fixed asset";
  if (
    pathname.startsWith("/depreciation-schedules/") &&
    pathname.endsWith("/edit")
  )
    return "Edit depreciation schedule";
  if (pathname.match(/^\/depreciation-schedules\/[^/]+\/[^/]+$/))
    return "Depreciation schedule";
  if (pathname.startsWith("/depreciation-schedules/")) return "Depreciation schedules";
  return routeTitles[pathname] ?? "";
}

/** Pages whose header follows the chosen language. */
const translatedTitles: Record<string, TranslationKey> = {
  "/venue-setup": "nav.venueSetup",
  "/products": "nav.products",
  "/products/new": "addProduct.newMenu",
  "/products/new/hostess": "addProduct.newHostess",
  "/products/new/rate": "addProduct.newRate",
};

interface ShellProps {
  children: ReactNode;
}

type MenuTabItem = {
  href: string;
  labelKey: TranslationKey;
};

/** Open pages kept as tabs; opening one more closes the oldest. */
const MAX_TABS = 8;
/** Tabs shown in the row; the rest wait behind "+N more". */
const VISIBLE_TABS = 5;

const SIDEBAR_ITEMS = getFlatSidebarMenuItems();

const TAB_MENU_ITEMS: MenuTabItem[] = SIDEBAR_ITEMS.map(({ href, labelKey }) => ({
  href,
  labelKey,
}));

function getMenuBase(pathname: string): MenuTabItem | null {
  const item = SIDEBAR_ITEMS.find((entry) => itemMatchesPath(entry, pathname));
  return item ? { href: item.href, labelKey: item.labelKey } : null;
}

function persistTabs(tabs: MenuTabItem[]) {
  try {
    localStorage.setItem(TAB_STORAGE_KEY, JSON.stringify(tabs));
  } catch {
    // Ignore storage failures in private mode or restricted environments.
  }
}

/** Pages with no sidebar or header: signing in and the no-access notice. */
const BARE_PATHS = new Set(["/", "/login", "/register", "/no-access"]);

/**
 * Pages still wrap themselves in Shell, but the frame itself is drawn once by
 * the root layout (AppShell), so the sidebar and header stay put between pages.
 */
export function Shell({ children }: ShellProps) {
  return <>{children}</>;
}

export function AppShell({ children }: ShellProps) {
  const pathname = usePathname();
  if (BARE_PATHS.has(pathname)) return <>{children}</>;
  return <AppFrame pathname={pathname}>{children}</AppFrame>;
}

function AppFrame({ children, pathname }: ShellProps & { pathname: string }) {
  const router = useRouter();
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [openTabs, setOpenTabs] = useState<MenuTabItem[]>([]);
  const [tabsLoaded, setTabsLoaded] = useState(false);
  const title = translatedTitles[pathname] ? t(translatedTitles[pathname]) : getTitle(pathname);
  const activeMenu = useMemo(() => getMenuBase(pathname), [pathname]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(TAB_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as MenuTabItem[];
      if (!Array.isArray(parsed)) return;
      const nextTabs = parsed.filter(
        (item) =>
          typeof item?.href === "string" &&
          typeof item?.labelKey === "string" &&
          TAB_MENU_ITEMS.some((m) => m.href === item.href),
      );
      setOpenTabs(nextTabs.slice(-MAX_TABS));
    } catch {
      // Ignore storage failures in private mode or restricted environments.
    }
    setTabsLoaded(true);
  }, []);

  useEffect(() => {
    if (!tabsLoaded) return;
    persistTabs(openTabs);
  }, [openTabs, tabsLoaded]);

  useEffect(() => {
    if (!tabsLoaded || pathname !== "/checkout") return;

    const checkoutTab = TAB_MENU_ITEMS.find(
      (item) => item.href === "/checkout",
    );
    if (!checkoutTab) return;

    const cleanupTimer = window.setTimeout(() => {
      setOpenTabs((currentTabs) => {
        const isCheckoutOnly =
          currentTabs.length === 1 &&
          currentTabs[0]?.href === checkoutTab.href;

        return isCheckoutOnly ? currentTabs : [checkoutTab];
      });
    }, 0);

    return () => window.clearTimeout(cleanupTimer);
  }, [pathname, tabsLoaded]);

  const displayedTabs = useMemo(() => {
    if (!activeMenu) return openTabs;
    if (openTabs.some((t) => t.href === activeMenu.href)) return openTabs;
    return [...openTabs, activeMenu].slice(-MAX_TABS);
  }, [openTabs, activeMenu]);

  const { rowTabs, moreTabs } = useMemo(() => {
    const row = displayedTabs.slice(0, VISIBLE_TABS);
    const more = displayedTabs.slice(VISIBLE_TABS);
    const activeHref = getMenuBase(pathname)?.href;
    const hiddenActive = more.find((tab) => tab.href === activeHref);
    if (hiddenActive && row.length) {
      const swapped = row[row.length - 1];
      return {
        rowTabs: [...row.slice(0, -1), hiddenActive],
        moreTabs: more.map((tab) => (tab === hiddenActive ? swapped : tab)),
      };
    }
    return { rowTabs: row, moreTabs: more };
  }, [displayedTabs, pathname]);

  function handleMenuNavigate(href: string) {
    const menu = TAB_MENU_ITEMS.find((item) => item.href === href);
    if (!menu) return;
    setOpenTabs((prev) => {
      if (prev.some((t) => t.href === menu.href)) {
        persistTabs(prev);
        return prev;
      }
      const nextTabs = [...prev, menu].slice(-MAX_TABS);
      persistTabs(nextTabs);
      return nextTabs;
    });
  }

  function handleCloseTab(href: string) {
    const idx = openTabs.findIndex((t) => t.href === href);
    if (idx < 0) return;

    const nextTabs = openTabs.filter((t) => t.href !== href);
    const isClosingActive = getMenuBase(pathname)?.href === href;

    setOpenTabs(nextTabs);
    persistTabs(nextTabs);

    if (isClosingActive) {
      const fallback = nextTabs[idx] ?? nextTabs[idx - 1] ?? null;
      router.push(fallback?.href ?? "/customers");
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <SidebarMenu
        isOpen={menuOpen}
        isCollapsed={isCollapsed}
        onClose={() => setMenuOpen(false)}
        pathname={pathname}
        onMenuNavigate={handleMenuNavigate}
      />
      <div className="flex h-screen flex-1 flex-col min-w-0 overflow-hidden">
        <Navbar
          onMenuToggle={() => setMenuOpen(true)}
          onCollapseToggle={() => setIsCollapsed((c) => !c)}
          isCollapsed={isCollapsed}
          title={title}
        />
        <SessionExpiryWarning />
        {pathname !== "/checkout" && displayedTabs.length > 0 && (
          <div className="border-b border-border bg-background/80 px-6 py-2 lg:px-8">
            <div className="mx-auto flex max-w-6xl items-center gap-2 overflow-x-auto">
              {rowTabs.map((tab) => {
                const isActive = getMenuBase(pathname)?.href === tab.href;
                return (
                  <div
                    key={tab.href}
                    className={cn(
                      "flex max-w-56 shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-sm shadow-sm",
                      isActive
                        ? "border-mint/40 bg-mint/10 text-foreground"
                        : "border-border bg-background text-muted",
                    )}
                  >
                    <button
                      type="button"
                      className="min-w-0 flex-1 truncate text-left font-medium hover:text-foreground"
                      onClick={() => router.push(tab.href)}
                      title={t(tab.labelKey)}
                    >
                      {t(tab.labelKey)}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCloseTab(tab.href)}
                      className="shrink-0 rounded p-0.5 text-muted hover:bg-muted/20 hover:text-foreground"
                      aria-label={`Close ${t(tab.labelKey)}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
              {moreTabs.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="flex shrink-0 items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-muted shadow-sm hover:text-foreground"
                    >
                      +{moreTabs.length} {t("common.more")}
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    {moreTabs.map((tab) => (
                      <DropdownMenuItem
                        key={tab.href}
                        className="flex items-center justify-between gap-4"
                        onSelect={() => router.push(tab.href)}
                      >
                        <span className="truncate">{t(tab.labelKey)}</span>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleCloseTab(tab.href);
                          }}
                          className="shrink-0 rounded p-0.5 text-muted hover:text-foreground"
                          aria-label={`Close ${t(tab.labelKey)}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        )}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="mx-auto max-w-6xl"
          >
            <PageGroupTabs pathname={pathname} />
            {children}
          </motion.div>
        </main>
      </div>
      <AiHelperChat />
    </div>
  );
}
