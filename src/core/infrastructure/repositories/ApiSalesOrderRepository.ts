import type {
  ISalesOrderRepository,
  GetSalesOrderEditsParams,
  GetSalesOrdersParams,
} from "@/core/domain/repositories/ISalesOrderRepository";
import type {
  SalesOrderEdit,
  SalesOrderEditListItem,
} from "@/core/domain/entities/SalesOrderEdit";
import type { BulkDeleteResult, SalesOrder } from "@/core/domain/entities/SalesOrder";
import type { SalesOrderDto } from "@/core/application/dtos/SalesOrderDto";
import { toSalesOrder } from "@/core/application/mappers/SalesOrderMapper";
import type { PaginatedResult } from "@/core/domain/types/pagination";
import type { HttpClient } from "../api/HttpClient";
import { API_ENDPOINTS } from "../api/constants";
import {
  mapPaginatedResult,
  parsePaginatedResponse,
} from "../api/parsePaginatedResponse";

function toApiDecimalStringFixed4(value: unknown): string {
  let n: number;
  if (typeof value === "number" && Number.isFinite(value)) n = value;
  else if (typeof value === "string") n = value.trim() ? Number(value.trim()) : 0;
  else n = NaN;
  if (!Number.isFinite(n)) return "0.0000";
  return n.toFixed(4);
}

function normalizeWritePayload(
  data: Omit<SalesOrderDto, "id" | "createdAt" | "updatedAt">
): Record<string, unknown> {
  return {
    ...data,
    subtotal: toApiDecimalStringFixed4((data as any).subtotal),
    totalDiscount: toApiDecimalStringFixed4((data as any).totalDiscount),
    totalTax: toApiDecimalStringFixed4((data as any).totalTax),
    grandTotal: toApiDecimalStringFixed4((data as any).grandTotal),
  };
}

export class ApiSalesOrderRepository implements ISalesOrderRepository {
  constructor(private readonly httpClient: HttpClient) {}

  async getAll(params?: GetSalesOrdersParams): Promise<PaginatedResult<SalesOrder>> {
    const page = params?.page ?? 1;
    const limit = params?.limit ?? 10;
    const { data, meta } = await this.httpClient.getPaginated<unknown>(API_ENDPOINTS.SALES_ORDERS.LIST, {
      params: {
        page,
        limit,
        ...(params?.search ? { search: params.search } : {}),
        ...(params?.sortBy ? { sortBy: params.sortBy } : {}),
        ...(params?.sortOrder ? { sortOrder: params.sortOrder } : {}),
        ...(params?.status ? { status: params.status } : {}),
        ...(params?.customerId ? { customerId: params.customerId } : {}),
        ...(params?.dateFrom ? { dateFrom: params.dateFrom } : {}),
        ...(params?.dateTo ? { dateTo: params.dateTo } : {}),
        ...(params?.serviceType ? { serviceType: params.serviceType } : {}),
      },
    });
    const parsed = parsePaginatedResponse<SalesOrderDto>({ data, meta }, { page, limit });
    return mapPaginatedResult(
      parsed,
      (dto) => toSalesOrder(dto as SalesOrderDto & { id: string }),
      (dto) => !!dto?.id,
    );
  }

  async getById(id: string): Promise<SalesOrder | null> {
    try {
      const dto = await this.httpClient.get<SalesOrderDto>(
        API_ENDPOINTS.SALES_ORDERS.BY_ID(id)
      );
      if (!dto?.id) return null;
      return toSalesOrder(dto as any);
    } catch {
      return null;
    }
  }

  async create(
    data: Omit<SalesOrderDto, "id" | "createdAt" | "updatedAt">
  ): Promise<SalesOrder> {
    const dto = await this.httpClient.post<SalesOrderDto>(
      API_ENDPOINTS.SALES_ORDERS.CREATE,
      normalizeWritePayload(data)
    );
    if (!dto?.id) throw new Error("Create sales order response missing id");
    return toSalesOrder(dto as any);
  }

  async update(
    id: string,
    data: Omit<SalesOrderDto, "id" | "createdAt" | "updatedAt">
  ): Promise<SalesOrder> {
    const dto = await this.httpClient.patch<SalesOrderDto>(
      API_ENDPOINTS.SALES_ORDERS.UPDATE(id),
      normalizeWritePayload(data)
    );
    return toSalesOrder({ ...(dto as any), id: (dto as any)?.id ?? id } as any);
  }

  async delete(id: string): Promise<void> {
    await this.httpClient.delete(API_ENDPOINTS.SALES_ORDERS.DELETE(id));
  }

  async bulkDelete(ids: string[], preview: boolean): Promise<BulkDeleteResult> {
    const result = await this.httpClient.post<BulkDeleteResult>(
      API_ENDPOINTS.SALES_ORDERS.BULK_DELETE,
      { ids, preview },
    );
    return {
      deleted: (result?.deleted ?? []).map((order) => ({
        ...order,
        grandTotal: Number(order.grandTotal) || 0,
        warnings: order.warnings ?? [],
      })),
      skipped: result?.skipped ?? [],
    };
  }

  async getEdits(id: string): Promise<SalesOrderEdit[]> {
    const rows = await this.httpClient.get<SalesOrderEdit[]>(
      API_ENDPOINTS.SALES_ORDERS.EDITS(id)
    );
    return Array.isArray(rows) ? rows : [];
  }

  async getAllEdits(
    params?: GetSalesOrderEditsParams
  ): Promise<PaginatedResult<SalesOrderEditListItem>> {
    const page = params?.page ?? 1;
    const limit = params?.limit ?? 20;
    const { data, meta } = await this.httpClient.getPaginated<unknown>(
      API_ENDPOINTS.SALES_ORDERS.ALL_EDITS,
      {
        params: {
          page,
          limit,
          ...(params?.search ? { search: params.search } : {}),
          ...(params?.dateFrom ? { dateFrom: params.dateFrom } : {}),
          ...(params?.dateTo ? { dateTo: params.dateTo } : {}),
        },
      }
    );
    const parsed = parsePaginatedResponse<SalesOrderEditListItem>(
      { data, meta },
      { page, limit }
    );
    return mapPaginatedResult(
      parsed,
      (dto) => dto,
      (dto) => !!dto?.id
    );
  }
}



