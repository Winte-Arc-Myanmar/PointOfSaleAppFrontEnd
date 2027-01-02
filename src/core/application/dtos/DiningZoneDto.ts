export interface DiningZoneDto {
  id?: string;
  tenantId: string;
  locationId?: string | null;
  name: string;
  layoutSvg: string;
  sortOrder: number;
  deletedAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export type DiningZoneCreateDto = Pick<
  DiningZoneDto,
  "tenantId" | "locationId" | "name" | "layoutSvg" | "sortOrder"
>;

export type DiningZoneUpdateDto = Pick<
  DiningZoneDto,
  "locationId" | "name" | "layoutSvg" | "sortOrder"
>;
