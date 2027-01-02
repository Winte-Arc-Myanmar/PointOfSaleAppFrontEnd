"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/presentation/components/ui/select";
import { useLocations } from "@/presentation/hooks/useLocations";
import { getPaginatedItems } from "@/presentation/hooks/pagination";
import { cn } from "@/lib/utils";

export const ALL_LOCATIONS = "__all_locations__";

/** Places inside a location, where no till stands. */
const STORAGE_SPOTS = ["aisle", "bin", "shelf"];

/** The shop's locations by name, and a label for a saved choice. */
export function useShopLocations(tenantId?: string | null, saved: string[] = []) {
  const { data } = useLocations({ page: 1, limit: 200 });
  const all = getPaginatedItems(data).filter(
    (l) => !l.deletedAt && (!tenantId || String(l.tenantId) === tenantId),
  );
  const places = all.filter(
    (l) => !STORAGE_SPOTS.includes(l.type?.toLowerCase() ?? "") || saved.includes(String(l.id)),
  );
  const names = new Map(all.map((l) => [String(l.id), l.name]));
  const nameOf = (id: string) => names.get(id) ?? (data ? "Removed location" : "…");
  const options = [
    ...places.map((l) => ({ id: String(l.id), name: l.name })),
    ...saved.filter((id) => !names.has(id)).map((id) => ({ id, name: nameOf(id) })),
  ];
  const labelOf = (ids: string[]) => (ids.length ? ids.map(nameOf).join(", ") : "All locations");
  return { options, labelOf };
}

/** One location, or every location ("" stands for all). */
export function LocationSelect({
  tenantId,
  value,
  onChange,
  id,
  className,
}: {
  tenantId?: string | null;
  value: string;
  onChange: (locationId: string) => void;
  id?: string;
  className?: string;
}) {
  const { options } = useShopLocations(tenantId, value ? [value] : []);
  return (
    <Select
      value={value || ALL_LOCATIONS}
      onValueChange={(next) => next && onChange(next === ALL_LOCATIONS ? "" : String(next))}
    >
      <SelectTrigger id={id} className={className} aria-label="Location">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL_LOCATIONS}>All locations</SelectItem>
        {options.map((l) => (
          <SelectItem key={l.id} value={l.id}>
            {l.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Any number of locations; none chosen means all of them. */
export function LocationChips({
  tenantId,
  value,
  onChange,
}: {
  tenantId?: string | null;
  value: string[];
  onChange: (locationIds: string[]) => void;
}) {
  const { options } = useShopLocations(tenantId, value);
  const chip = (key: string, label: string, selected: boolean, onClick: () => void) => (
    <button
      key={key}
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "rounded-full border px-4 py-1.5 text-sm transition-colors",
        selected ? "border-mint bg-mint/15 font-medium" : "border-border text-muted hover:border-mint/60",
      )}
    >
      {label}
    </button>
  );
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">Locations</p>
      <div className="flex flex-wrap gap-2">
        {chip(ALL_LOCATIONS, "All locations", value.length === 0, () => onChange([]))}
        {options.map((l) =>
          chip(l.id, l.name, value.includes(l.id), () =>
            onChange(value.includes(l.id) ? value.filter((id) => id !== l.id) : [...value, l.id]),
          ),
        )}
      </div>
    </div>
  );
}
