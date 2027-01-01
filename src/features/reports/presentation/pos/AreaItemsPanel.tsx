"use client";

import { useEffect, useMemo, useState } from "react";
import container from "@/core/infrastructure/di/container";
import type { PosType } from "@/core/domain/entities/PosReport";
import type { ItemSalesRow } from "@/core/domain/entities/Report";
import {
  ITEM_SALES_SORT_FIELDS,
  type GetItemSalesParams,
  type ItemSalesSortBy,
} from "@/core/domain/repositories/IReportRepository";
import type { IReportService } from "@/core/domain/services/IReportService";
import { allPages, ReportTable } from "@/features/reports/presentation/report-export";
import { formatCount, formatMoney, formatQuantity, withRowIds } from "@/features/reports/presentation/report-utils";
import { Input } from "@/presentation/components/ui/input";
import { Label } from "@/presentation/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/presentation/components/ui/select";
import { getPaginatedItems } from "@/presentation/hooks/pagination";
import { useCategories } from "@/presentation/hooks/useCategories";
import { useItemSales } from "@/presentation/hooks/useReports";
import { ReportPanel, SummaryCard } from "../plain/dashboard-ui";
import type { DashboardRange } from "../plain/types";
import { tableColumns, type ReportColumn } from "./report-columns";

const ALL = "__all__";
const PAGE_SIZE = 50;

const AREA: Record<PosType, { title: string; sold: string }> = {
  SPA: { title: "SPA items summary", sold: "on SPA bills" },
  KTV: { title: "KTV items summary", sold: "on KTV bills" },
  BAR: { title: "Bar items summary", sold: "at the bar and every other till that isn't SPA or KTV" },
};

const SORT_LABELS: Record<ItemSalesSortBy, string> = {
  quantitySold: "Qty sold",
  netSales: "Net sales",
  grossSales: "Gross sales",
  refundAmount: "Refunds",
  productName: "Item name",
  categoryName: "Category",
};

const COLUMNS: ReportColumn<ItemSalesRow>[] = [
  {
    key: "item",
    header: "Item",
    value: (row) => (row.variantName ? `${row.productName} (${row.variantName})` : row.productName),
  },
  { key: "categoryName", header: "Category", value: (row) => row.categoryName },
  { key: "quantitySold", header: "Qty", value: (row) => row.quantitySold, format: "quantity" },
  { key: "grossSales", header: "Gross sales", value: (row) => row.grossSales, format: "money" },
  {
    key: "discounts",
    header: "Discounts",
    value: (row) => Number(row.lineDiscounts) + Number(row.orderDiscounts),
    format: "money",
  },
  { key: "netSales", header: "Net sales", value: (row) => row.netSales, format: "money" },
  { key: "quantityComped", header: "Free qty", value: (row) => row.quantityComped, format: "quantity" },
  { key: "refundAmount", header: "Refunds", value: (row) => row.refundAmount, format: "money" },
];

export function AreaItemsPanel({ range, posType }: { range: DashboardRange; posType: PosType }) {
  const [page, setPage] = useState(1);
  const [pageKey, setPageKey] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState(ALL);
  const [sortBy, setSortBy] = useState<ItemSalesSortBy>("quantitySold");

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const filterKey = [range.from, range.to, range.locationId, search, categoryId, sortBy].join("|");
  const currentPage = pageKey === filterKey ? page : 1;
  const params: GetItemSalesParams = {
    ...range,
    posType,
    search: search || undefined,
    categoryId: categoryId === ALL ? undefined : categoryId,
    sortBy,
    sortOrder: sortBy === "productName" || sortBy === "categoryName" ? "asc" : "desc",
  };

  const categories = getPaginatedItems(useCategories({ page: 1, limit: 200 }).data);
  const query = useItemSales({ ...params, page: currentPage, limit: PAGE_SIZE });
  const data = query.data;
  const columns = useMemo(() => tableColumns(COLUMNS), []);

  const loadAll = () =>
    allPages(async (p) => {
      const result = await container
        .resolve<IReportService>("reportService")
        .getItemSales({ ...params, page: p, limit: 500 });
      return { rows: withRowIds(result.items, (row) => row.variantId), totalPages: result.meta.totalPages };
    });

  return (
    <ReportPanel
      title={AREA[posType].title}
      description={`Every item sold ${AREA[posType].sold}. Bill discounts are spread across their items, so net sales match the Summary tab. Refunds count on the day they were made.`}
      isLoading={query.isLoading}
      isFetching={query.isFetching}
      error={query.error}
      onRetry={() => query.refetch()}
    >
      {data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SummaryCard label="Items" value={formatCount(data.totals.itemCount)} />
            <SummaryCard label="Qty sold" value={formatQuantity(data.totals.quantitySold)} />
            <SummaryCard label="Net sales" value={formatMoney(data.totals.netSales)} />
            <SummaryCard label="Refunds" value={formatMoney(data.totals.refundAmount)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3 print:hidden">
            <div className="space-y-2">
              <Label htmlFor="area-item-search">Search</Label>
              <Input
                id="area-item-search"
                value={searchInput}
                placeholder="Item name"
                onChange={(event) => setSearchInput(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="area-item-category">Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger id="area-item-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={String(category.id)} value={String(category.id)}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="area-item-sort">Sort by</Label>
              <Select value={sortBy} onValueChange={(value) => setSortBy(value as ItemSalesSortBy)}>
                <SelectTrigger id="area-item-sort">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ITEM_SALES_SORT_FIELDS.map((field) => (
                    <SelectItem key={field} value={field}>
                      {SORT_LABELS[field]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <ReportTable
            data={withRowIds(data.items, (row) => row.variantId)}
            loadAll={loadAll}
            title="Items"
            columns={columns}
            emptyText="No items sold match these dates and filters."
            currentPage={data.meta.page || currentPage}
            totalPages={data.meta.totalPages}
            totalItems={data.meta.total}
            pageSize={data.meta.limit || PAGE_SIZE}
            onPageChange={(next) => {
              setPage(next);
              setPageKey(filterKey);
            }}
          />
        </>
      ) : null}
    </ReportPanel>
  );
}
