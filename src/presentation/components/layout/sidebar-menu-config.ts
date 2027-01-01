import type { LucideIcon } from "lucide-react";
import {
  BadgePercent,
  Ban,
  BarChart3,
  BookText,
  Clock,
  CreditCard,
  FileSpreadsheet,
  FolderTree,
  Gift,
  History,
  Hourglass,
  LayoutDashboard,
  LayoutGrid,
  MessageSquareText,
  Monitor,
  Package,
  Percent,
  Printer,
  Receipt,
  RotateCcw,
  Ruler,
  ScrollText,
  Shield,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Ticket,
  TvMinimal,
  MicVocal,
  Upload,
  UserRound,
  Users,
  UtensilsCrossed,
  Warehouse,
  PackagePlus,
} from "lucide-react";
import type { TranslationKey } from "@/presentation/i18n/translations";

/** One of the pages a sidebar link groups, shown as tabs across their tops. */
export interface SidebarSubPage {
  href: string;
  labelKey: TranslationKey;
  permissions?: string[];
}

export interface SidebarMenuItem {
  href: string;
  labelKey: TranslationKey;
  icon: LucideIcon;
  permissions?: string[];
  adminOnly?: boolean;
  /** Rarely needed: listed only when "Show advanced pages" is on. */
  advanced?: boolean;
  /** Pages this link stands for; it opens the first one the user may see. */
  pages?: SidebarSubPage[];
}

export interface SidebarMenuGroup {
  id: string;
  labelKey: TranslationKey;
  icon: LucideIcon;
  items: SidebarMenuItem[];
  /** Entire group only for system admins (e.g. some admin routes mixed with tenant routes). */
  requiresSystemAdmin?: boolean;
}

export const SIDEBAR_MENU_GROUPS: SidebarMenuGroup[] = [
  {
    id: "sales",
    labelKey: "nav.groupSales",
    icon: Receipt,
    items: [
      {
        href: "/sales-orders",
        labelKey: "nav.salesOrders",
        icon: Receipt,
        permissions: ["sales-orders:read"],
      },
      {
        href: "/order-edits",
        labelKey: "nav.orderEdits",
        icon: History,
        permissions: ["sales-orders:read"],
      },
      // {
      //   href: "/tip-pools",
      //   labelKey: "nav.tipPools",
      //   icon: HandCoins,
      //   permissions: ["tip-pools:read"],
      // },
      {
        href: "/counter-orders",
        labelKey: "nav.counterOrders",
        icon: ShoppingBag,
        permissions: ["counter-orders:read"],
      },
      {
        href: "/dashboard",
        labelKey: "nav.dashboard",
        icon: LayoutDashboard,
        permissions: ["reports:read"],
      },
      {
        href: "/reports",
        labelKey: "nav.reports",
        icon: BarChart3,
        permissions: ["reports:read"],
      },
    ],
  },
  {
    id: "pos-operation",
    labelKey: "nav.groupPosOperation",
    icon: ShoppingCart,
    items: [
      {
        href: "/venue-setup",
        labelKey: "nav.venueSetup",
        icon: SlidersHorizontal,
        permissions: ["pos:venue-setting:write"],
      },
      {
        href: "/ktv-rooms",
        labelKey: "nav.ktvRooms",
        icon: TvMinimal,
        permissions: ["hospitality:ktv-room:read"],
      },
      {
        href: "/hostesses",
        labelKey: "nav.hostesses",
        icon: MicVocal,
        permissions: ["hospitality:hostess:read"],
      },
      {
        href: "/spa-rooms",
        labelKey: "nav.spaRooms",
        icon: Sparkles,
        permissions: ["hospitality:spa-room:read"],
      },
      // {
      //   href: "/checkout",
      //   labelKey: "nav.checkout",
      //   icon: ShoppingCart,
      //   permissions: ["sales:checkout:write"],
      // },
      {
        href: "/refunds",
        labelKey: "nav.refunds",
        icon: RotateCcw,
        permissions: ["sales:refund:write", "sales:refund:read"],
      },
      {
        href: "/pos-registers",
        labelKey: "nav.posRegisters",
        icon: Monitor,
        permissions: ["pos-registers:read"],
      },
      {
        href: "/pos-sessions",
        labelKey: "nav.posSessions",
        icon: Clock,
        permissions: ["pos-sessions:read"],
      },
      // {
      //   href: "/sections",
      //   labelKey: "nav.sections",
      //   icon: LayoutGrid,
      //   permissions: ["sections:read"],
      // },
      {
        href: "/promotion-rules",
        labelKey: "nav.promotionRules",
        icon: Percent,
        permissions: ["promotion-rules:read"],
      },
    ],
  },
  {
    id: "kds-table",
    labelKey: "nav.groupKdsTable",
    icon: UtensilsCrossed,
    items: [
      {
        href: "/dining-tables",
        labelKey: "nav.floorAndTables",
        icon: LayoutGrid,
        permissions: ["dining-tables:read", "dining-zones:read"],
        pages: [
          { href: "/dining-tables", labelKey: "nav.diningTables", permissions: ["dining-tables:read"] },
          { href: "/dining-zones", labelKey: "nav.diningZones", permissions: ["dining-zones:read"] },
        ],
      },
      // {
      //   href: "/table-sessions",
      //   labelKey: "nav.tableSessions",
      //   icon: ClipboardList,
      //   permissions: ["table-sessions:read"],
      // },
      // {
      //   href: "/reservations",
      //   labelKey: "nav.reservations",
      //   icon: CalendarDays,
      //   permissions: ["reservations:read"],
      // },
      {
        href: "/waitlist",
        labelKey: "nav.waitlist",
        icon: Hourglass,
        permissions: ["waitlist:read"],
      },
      {
        href: "/kds-stations",
        labelKey: "nav.kdsStations",
        icon: TvMinimal,
        permissions: ["kds-stations:read"],
      },
      {
        href: "/kds-tickets",
        labelKey: "nav.kdsTickets",
        icon: Ticket,
        permissions: ["kds-tickets:read"],
      },
      {
        href: "/kitchen-printers",
        labelKey: "nav.kitchenPrinters",
        icon: Printer,
        permissions: ["kitchen-printers:read"],
      },
      // {
      //   href: "/printer-setup",
      //   labelKey: "nav.printerSetup",
      //   icon: Printer,
      //   permissions: ["kitchen-printers:read"],
      // },
    ],
  },
  {
    id: "product-menu",
    labelKey: "nav.groupProductMenu",
    icon: Package,
    items: [
      {
        href: "/products",
        labelKey: "nav.products",
        icon: Package,
        permissions: ["products:read"],
      },
      {
        href: "/categories",
        labelKey: "nav.categories",
        icon: FolderTree,
        permissions: ["categories:read"],
      },
      // {
      //   href: "/bundles",
      //   labelKey: "nav.bundles",
      //   icon: Layers,
      //   permissions: ["bundles:read"],
      // },
      // {
      //   href: "/recipes",
      //   labelKey: "nav.recipes",
      //   icon: FlaskConical,
      //   permissions: ["recipes:read"],
      // },
      // {
      //   href: "/pricing-schedules",
      //   labelKey: "nav.pricingSchedules",
      //   icon: CalendarClock,
      //   permissions: ["pricing-schedules:read"],
      // },
      {
        href: "/modifier-groups",
        labelKey: "nav.modifierGroups",
        icon: SlidersHorizontal,
        permissions: ["modifier-groups:read"],
      },
      {
        href: "/uoms",
        labelKey: "nav.units",
        icon: Ruler,
        permissions: ["uom:read"],
        pages: [
          { href: "/uoms", labelKey: "nav.uoms", permissions: ["uom:read"] },
          { href: "/uom-classes", labelKey: "nav.uomClasses", permissions: ["uom:read"] },
        ],
      },
    ],
  },
  {
    id: "crm-loyalty",
    labelKey: "nav.groupCrmLoyalty",
    icon: UserRound,
    items: [
      {
        href: "/customers",
        labelKey: "nav.customers",
        icon: UserRound,
        permissions: ["customers:read"],
      },
      {
        href: "/customer-interactions",
        labelKey: "nav.interactions",
        icon: MessageSquareText,
        permissions: ["customer-interactions:read"],
      },
      {
        href: "/loyalty-ledger",
        labelKey: "nav.loyaltyLedger",
        icon: Gift,
        permissions: ["loyalty-ledger:read"],
      },
      {
        href: "/guest-cards",
        labelKey: "nav.guestCards",
        icon: CreditCard,
        permissions: [
          "guestcard:card:read",
          "guestcard:wallet:read",
          "card-tiers:read",
          "membership-card-templates:read",
        ],
        pages: [
          { href: "/guest-cards", labelKey: "nav.cards", permissions: ["guestcard:card:read"] },
          { href: "/memberships", labelKey: "nav.memberships", permissions: ["guestcard:wallet:read"] },
          {
            href: "/card-tiers",
            labelKey: "nav.membershipCardTemplates",
            permissions: ["card-tiers:read", "membership-card-templates:read"],
          },
        ],
      },
    ],
  },
  {
    id: "inventory-procurement",
    labelKey: "nav.groupInventoryProcurement",
    icon: ScrollText,
    items: [
      {
        href: "/inventory-ledger",
        labelKey: "nav.inventoryLedger",
        icon: ScrollText,
        permissions: ["inventory-ledger:read"],
      },
      // {
      //   href: "/branches",
      //   labelKey: "nav.branches",
      //   icon: MapPin,
      //   permissions: ["branches:read"],
      // },
      {
        href: "/locations",
        labelKey: "nav.locations",
        icon: Warehouse,
        permissions: ["locations:read"],
      },
      // {
      //   href: "/vendors",
      //   labelKey: "nav.vendors",
      //   icon: Truck,
      //   permissions: ["vendors:read"],
      // },
      // {
      //   href: "/purchase-requisitions",
      //   labelKey: "nav.purchaseRequisitions",
      //   icon: ClipboardList,
      //   permissions: ["purchase-requisitions:read"],
      // },
      // {
      //   href: "/purchase-orders",
      //   labelKey: "nav.purchaseOrders",
      //   icon: ShoppingBag,
      //   permissions: ["purchase-orders:read"],
      // },
      // {
      //   href: "/vendor-invoices",
      //   labelKey: "nav.vendorInvoices",
      //   icon: FileSpreadsheet,
      //   permissions: ["vendor-invoices:read"],
      // },
      // {
      //   href: "/transfer-orders",
      //   labelKey: "nav.transferOrders",
      //   icon: ArrowLeftRight,
      //   permissions: ["transfer-orders:read"],
      // },
      // {
      //   href: "/transfer-order-lines",
      //   labelKey: "nav.transferOrderLines",
      //   icon: ListTree,
      //   permissions: ["transfer-order-lines:read"],
      // },
      // {
      //   href: "/grn-lines",
      //   labelKey: "nav.grnLines",
      //   icon: ListTree,
      //   permissions: ["grn-lines:read"],
      // },
      // {
      //   href: "/goods-received-notes",
      //   labelKey: "nav.goodsReceivedNotes",
      //   icon: ClipboardCheck,
      //   permissions: ["goods-received-notes:read"],
      // },
      // {
      //   href: "/landed-cost-allocations",
      //   labelKey: "nav.landedCostAllocations",
      //   icon: Scale,
      //   permissions: ["landed-cost-allocations:read"],
      // },
    ],
  },
  {
    id: "finance-accounting",
    labelKey: "nav.groupFinanceAccounting",
    icon: BookText,
    items: [
      {
        href: "/extra-fees",
        labelKey: "nav.extraFees",
        icon: PackagePlus,
        permissions: ["products:read"],
      },
      {
        href: "/discount-reasons",
        labelKey: "nav.discountReasons",
        icon: Tag,
        permissions: ["discount-reasons:read"],
      },
      {
        href: "/void-reasons",
        labelKey: "nav.voidReasons",
        icon: Ban,
        permissions: ["void-reasons:read"],
      },
      {
        href: "/payment-methods",
        labelKey: "nav.paymentMethods",
        icon: CreditCard,
        permissions: ["payment-methods:read"],
      },
      // {
      //   href: "/exchange-rates",
      //   labelKey: "nav.exchangeRates",
      //   icon: ArrowLeftRight,
      //   permissions: ["exchange-rates:read"],
      // },
      {
        href: "/tax-rates",
        labelKey: "nav.taxRates",
        icon: BadgePercent,
        permissions: ["tax-rates:read"],
      },
      // {
      //   href: "/reconciliation-matches",
      //   labelKey: "nav.reconciliationMatches",
      //   icon: GitCompareArrows,
      //   permissions: ["reconciliation-matches:read"],
      // },
      // {
      //   href: "/fixed-assets",
      //   labelKey: "nav.fixedAssets",
      //   icon: Building,
      //   permissions: ["fixed-assets:read"],
      // },
      // {
      //   href: "/depreciation-schedules",
      //   labelKey: "nav.depreciationSchedules",
      //   icon: CalendarClock,
      //   permissions: ["depreciation-schedules:read"],
      // },
      // {
      //   href: "/chart-of-accounts",
      //   labelKey: "nav.chartOfAccounts",
      //   icon: BookText,
      //   permissions: ["chart-of-accounts:read"],
      // },
      // {
      //   href: "/accounting-periods",
      //   labelKey: "nav.accountingPeriods",
      //   icon: CalendarRange,
      //   permissions: ["accounting-periods:read"],
      // },
      // {
      //   href: "/journal-entries",
      //   labelKey: "nav.journalEntries",
      //   icon: NotebookPen,
      //   permissions: ["journal-entries:read"],
      // },
      // {
      //   href: "/journal-lines",
      //   labelKey: "nav.journalLines",
      //   icon: ListTree,
      //   permissions: ["journal-lines:read"],
      // },
      // {
      //   href: "/bank-statements",
      //   labelKey: "nav.bankStatements",
      //   icon: Landmark,
      //   permissions: ["bank-statements:read"],
      // },
      // {
      //   href: "/bank-statement-lines",
      //   labelKey: "nav.bankStatementLines",
      //   icon: ListTree,
      //   permissions: ["bank-statement-lines:read"],
      // },
    ],
  },
  {
    id: "staff-access",
    labelKey: "nav.groupStaffAccess",
    icon: Users,
    items: [
      {
        href: "/users",
        labelKey: "nav.users",
        icon: Users,
        permissions: ["iam:user:write"],
      },
      {
        href: "/roles",
        labelKey: "nav.roles",
        icon: Shield,
        permissions: ["iam:role:write"],
      },
      {
        href: "/role-templates",
        labelKey: "nav.roleTemplates",
        icon: LayoutGrid,
        adminOnly: true,
      },
    ],
  },
  {
    id: "ai-assistant",
    labelKey: "nav.groupAiAssistant",
    icon: Sparkles,
    items: [
      {
        href: "/uploads",
        labelKey: "nav.uploads",
        icon: Upload,
        permissions: ["uploads:read"],
      },
      {
        href: "/data-transfer",
        labelKey: "nav.importExport",
        icon: FileSpreadsheet,
        permissions: ["users:read", "products:read"],
      },
    ],
  },
  // {
  //   id: "system-administration",
  //   labelKey: "nav.groupSystemAdministration",
  //   icon: ShieldPlus,
  //   items: [
  //     {
  //       href: "/tenants",
  //       labelKey: "nav.tenants",
  //       icon: Building2,
  //       permissions: ["tenants:read"],
  //     },
  //     {
  //       href: "/admin/onboard",
  //       labelKey: "nav.onboardTenant",
  //       icon: ShieldPlus,
  //       adminOnly: true,
  //     },
  //     {
  //       href: "/users",
  //       labelKey: "nav.users",
  //       icon: Users,
  //       permissions: ["users:read"],
  //     },
  //     {
  //       href: "/roles",
  //       labelKey: "nav.roles",
  //       icon: Shield,
  //       permissions: ["roles:read"],
  //     },
  //     {
  //       href: "/admin/create-user",
  //       labelKey: "nav.createUser",
  //       icon: UserRoundPlus,
  //       adminOnly: true,
  //     },
  //     {
  //       href: "/admin/assign-role",
  //       labelKey: "nav.assignRole",
  //       icon: UserCog,
  //       adminOnly: true,
  //     },
  //     {
  //       href: "/admin/assign-permissions",
  //       labelKey: "nav.assignPermissions",
  //       icon: KeyRound,
  //       adminOnly: true,
  //     },
  //   ],
  // },
];

/** Flat list for tabs and other consumers. */
export function getFlatSidebarMenuItems(): SidebarMenuItem[] {
  return SIDEBAR_MENU_GROUPS.flatMap((group) => group.items);
}

function onPath(pathname: string, href: string): boolean {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

/** Whether the page open at `pathname` belongs to this link, or to one of its pages. */
export function itemMatchesPath(item: SidebarMenuItem, pathname: string): boolean {
  return onPath(pathname, item.href) || Boolean(item.pages?.some((p) => onPath(pathname, p.href)));
}

/** The link grouping several pages that the page at `pathname` is one of. */
export function findPageGroupForPath(pathname: string): SidebarMenuItem | null {
  return getFlatSidebarMenuItems().find((item) => item.pages && itemMatchesPath(item, pathname)) ?? null;
}

export function findSidebarGroupForPath(pathname: string): string | null {
  for (const group of SIDEBAR_MENU_GROUPS) {
    if (group.items.some((item) => itemMatchesPath(item, pathname))) return group.id;
  }
  return null;
}
