import type { DataTableColumn } from "@/presentation/components/data-table";
import type { Product } from "@/core/domain/entities/Product";
import { AvailabilityToggle } from "./AvailabilityToggle";
import { KIND_LABEL, soldAtLabel, soldByLabel } from "./product-kind-text";

type ProductTableColumnOptions = {
  onView?: (product: Product) => void;
  locationLabel: (locationIds: string[]) => string;
};

export function getProductTableColumns(
  options: ProductTableColumnOptions,
): DataTableColumn<Product>[] {
  const { onView, locationLabel } = options;

  return [
    {
      key: "name",
      header: "Name",
      sortable: true,
      className: "min-w-[120px] max-w-[200px]",
      render: (p) => (
        onView ? (
          <button
            type="button"
            className="inline-flex max-w-full cursor-pointer items-center rounded-sm font-medium text-foreground truncate text-left transition-colors hover:text-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint/40"
            title={p.name}
            onClick={() => onView(p)}
          >
            {p.name}
          </button>
        ) : (
          <span className="font-medium text-foreground truncate" title={p.name}>
            {p.name}
          </span>
        )
      ),
    },
    {
      key: "isAvailable",
      header: "Availability",
      className: "min-w-[130px]",
      render: (p) => (
        <AvailabilityToggle
          productId={String(p.id)}
          productName={p.name}
          isAvailable={p.isAvailable}
        />
      ),
    },
    {
      key: "kind",
      header: "Kind",
      className: "min-w-[90px]",
      render: (p) => <span className="text-muted">{KIND_LABEL[p.kind]}</span>,
    },
    {
      key: "soldAt",
      header: "Sold at",
      className: "min-w-[110px]",
      render: (p) => <span className="text-muted">{soldAtLabel(p.soldAt)}</span>,
    },
    {
      key: "locationIds",
      header: "Locations",
      className: "min-w-[130px]",
      render: (p) => <span className="text-muted">{locationLabel(p.locationIds)}</span>,
    },
    {
      key: "soldBy",
      header: "Sold by",
      className: "min-w-[80px]",
      render: (p) => <span className="text-muted">{soldByLabel(p)}</span>,
    },
    {
      key: "baseSku",
      header: "Base SKU",
      sortable: true,
      className: "min-w-[100px] max-w-[160px]",
      render: (p) => (
        <span className="text-muted truncate" title={p.baseSku}>
          {p.baseSku}
        </span>
      ),
    },
    {
      key: "basePrice",
      header: "Base price",
      className: "min-w-[80px] max-w-[120px]",
      render: (p) => (
        <span className="text-muted">
          {typeof p.basePrice === "number" ? p.basePrice : "—"}
        </span>
      ),
    },
    {
      key: "categoryName",
      header: "Category",
      className: "min-w-[100px] max-w-[160px]",
      render: (p) => (
        <span className="text-muted truncate" title={p.categoryName ?? ""}>
          {p.categoryName ?? "—"}
        </span>
      ),
    },
    {
      key: "baseUomName",
      header: "UOM",
      className: "min-w-[70px] max-w-[100px]",
      render: (p) => (
        <span className="text-muted">{p.baseUomName ?? "—"}</span>
      ),
    },
    {
      key: "trackingType",
      header: "Tracking",
      className: "min-w-[80px] max-w-[120px]",
      render: (p) => <span className="text-muted">{p.trackingType}</span>,
    },
    {
      key: "isTaxable",
      header: "Taxable",
      className: "min-w-[72px] max-w-[90px]",
      render: (p) => (
        <span className="text-muted">
          {p.isTaxable == null ? "—" : p.isTaxable ? "Yes" : "No"}
        </span>
      ),
    },
  ];
}
